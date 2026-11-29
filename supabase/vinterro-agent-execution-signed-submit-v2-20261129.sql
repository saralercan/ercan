-- Vinterro One: V2 signed provider-result submission.
-- PROPOSAL ONLY. Apply only after independent review and coordinated worker rollout.
-- Depends on vinterro-agent-execution-receipt-signature-v2-20261129.sql.
-- No migration has been applied to the live Supabase project by this pilot.
--
-- The application verifies Ed25519 with a trusted public key before this RPC.
-- This function independently verifies the output digest and proof shape,
-- inserts only proof metadata into the immutable receipt table, and stores
-- reviewable output text only on the run row in the same transaction.

begin;

create or replace function public.vinterro_agent_submit_signed_provider_result(
  p_run_id uuid,
  p_worker_id text,
  p_provider text,
  p_model text,
  p_provider_request_id text,
  p_input_tokens bigint,
  p_output_tokens bigint,
  p_output_text text,
  p_output_sha256 text,
  p_evidence_signature text
)
returns jsonb
language plpgsql
security definer
set search_path to 'pg_catalog', 'pg_temp'
as $function$
declare
  v_now timestamptz := pg_catalog.now();
  v_run public.ercan_os_runs%rowtype;
  v_receipt vinterro_internal.agent_execution_receipts%rowtype;
begin
  if coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
    raise exception 'service_role_backend_only' using errcode = '42501';
  end if;

  if p_run_id is null
    or p_worker_id is null
    or length(pg_catalog.btrim(p_worker_id)) < 3
    or p_provider is distinct from 'openai-api'
    or p_model is null
    or length(pg_catalog.btrim(p_model)) not between 2 and 256
    or p_provider_request_id is null
    or length(pg_catalog.btrim(p_provider_request_id)) not between 3 and 256
    or p_input_tokens is null
    or p_output_tokens is null
    or p_input_tokens < 0
    or p_output_tokens < 0
    or p_input_tokens::numeric + p_output_tokens::numeric <= 0
    or p_output_text is null
    or length(pg_catalog.btrim(p_output_text)) < 1
    or length(p_output_text) > 16000
    or p_output_sha256 is null
    or p_output_sha256 !~ '^[a-f0-9]{64}$'
    or p_evidence_signature is null
    or p_evidence_signature !~ '^[A-Za-z0-9_-]{86}$'
  then
    raise exception 'signed_provider_evidence_invalid' using errcode = '22023';
  end if;

  if pg_catalog.encode(
       extensions.digest(pg_catalog.convert_to(p_output_text, 'UTF8'), 'sha256'),
       'hex'
     ) is distinct from p_output_sha256 then
    raise exception 'provider_output_digest_mismatch' using errcode = '22023';
  end if;

  if not vinterro_internal.sales_worker_authorized(p_worker_id) then
    raise exception 'worker_token_invalid' using errcode = '42501';
  end if;

  -- Reconcile a retry after an ambiguous client response without inserting a
  -- second immutable receipt or invoking the provider again.
  select e.* into v_receipt
    from vinterro_internal.agent_execution_receipts e
   where e.run_id = p_run_id;

  if found then
    select r.* into v_run
      from public.ercan_os_runs r
     where r.id = p_run_id;

    if found
      and v_run.status = 'under_review'
      and v_run.output ->> 'worker_id' = p_worker_id
      and v_run.output ->> 'provider' = p_provider
      and v_run.output ->> 'model' = p_model
      and v_run.output ->> 'provider_request_id' = p_provider_request_id
      and v_run.output ->> 'input_tokens' = p_input_tokens::text
      and v_run.output ->> 'output_tokens' = p_output_tokens::text
      and v_receipt.worker_id = p_worker_id
      and v_receipt.provider = p_provider
      and v_receipt.model = p_model
      and v_receipt.provider_request_id = p_provider_request_id
      and v_receipt.input_tokens = p_input_tokens
      and v_receipt.output_tokens = p_output_tokens
      and v_receipt.signature_version = 2
      and v_receipt.output_sha256 = p_output_sha256
      and v_receipt.evidence_signature = p_evidence_signature
      and v_run.output ->> 'execution' = 'provider_output_awaiting_independent_review'
      and v_run.output ->> 'output_sha256' = p_output_sha256
      and v_run.output ->> 'text' = p_output_text
    then
      return pg_catalog.jsonb_build_object(
        'ok', true,
        'run_id', p_run_id,
        'status', 'under_review',
        'independent_supervision_required', true,
        'idempotent_replay', true
      );
    end if;

    raise exception 'signed_receipt_conflict' using errcode = '23505';
  end if;

  if not exists (
    select 1
      from public.vinterro_sales_worker_credentials w
     where w.worker_id = p_worker_id
       and w.active is true
       and 'agent.execute' = any(w.capabilities)
       and w.last_seen_at between v_now - interval '3 minutes' and v_now
  ) then
    raise exception 'registered_agent_executor_required' using errcode = '42501';
  end if;

  select r.* into v_run
    from public.ercan_os_runs r
   where r.id = p_run_id
     and r.status = 'running'
     and r.requested_by is not null
     and r.completed_at is null
     and r.created_at between v_now - interval '30 minutes' and v_now
     and r.output ->> 'decision' = 'allow'
     and r.output ->> 'requested_action' in ('read', 'research')
     and r.output ->> 'execution' = 'claimed_by_verified_worker'
     and r.output ->> 'worker_id' = p_worker_id
     and r.output ->> 'operator_mfa_aal' = 'aal2'
     and r.output ->> 'operator_mfa_verified_at' is not null
   for update of r skip locked;

  if not found then
    raise exception 'matching_claimed_run_required' using errcode = '42501';
  end if;

  insert into vinterro_internal.agent_execution_receipts (
    run_id, worker_id, provider, model, provider_request_id,
    input_tokens, output_tokens, receipt_recorded_at,
    signature_version, output_sha256, evidence_signature
  ) values (
    p_run_id, p_worker_id, p_provider, p_model, p_provider_request_id,
    p_input_tokens, p_output_tokens, v_now,
    2, p_output_sha256, p_evidence_signature
  );

  -- Output text is kept on the run for independent review. The immutable
  -- receipt row above contains only identifiers, usage and signed digest proof.
  update public.ercan_os_runs r
     set status = 'under_review',
         output = coalesce(r.output, '{}'::jsonb) ||
           pg_catalog.jsonb_build_object(
             'execution', 'provider_output_awaiting_independent_review',
             'provider', p_provider,
             'model', p_model,
             'provider_request_id', p_provider_request_id,
             'input_tokens', p_input_tokens,
             'output_tokens', p_output_tokens,
             'output_sha256', p_output_sha256,
             'signature_version', 2,
             'text', p_output_text
           ),
         trace = coalesce(r.trace, '[]'::jsonb) ||
           pg_catalog.jsonb_build_array(
             pg_catalog.jsonb_build_object(
               'event', 'worker_signed_provider_result_attested',
               'worker_id', p_worker_id,
               'at', v_now
             )
           )
   where r.id = p_run_id
     and r.status = 'running';

  if not found then
    raise exception 'run_state_conflict' using errcode = '23514';
  end if;

  return pg_catalog.jsonb_build_object(
    'ok', true,
    'run_id', p_run_id,
    'status', 'under_review',
    'independent_supervision_required', true,
    'idempotent_replay', false
  );
end;
$function$;

revoke all on function public.vinterro_agent_submit_signed_provider_result(
  uuid, text, text, text, text, bigint, bigint, text, text, text
) from public, anon, authenticated;
grant execute on function public.vinterro_agent_submit_signed_provider_result(
  uuid, text, text, text, text, bigint, bigint, text, text, text
) to service_role;

commit;
