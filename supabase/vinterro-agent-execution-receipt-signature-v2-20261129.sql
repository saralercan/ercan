-- Vinterro One: persist the V2 Ed25519 execution proof beside the immutable receipt.
-- This is a migration proposal only. Do not apply to a live database from the pilot.
-- The application verifies the signature with a trusted public key before INSERT;
-- PostgreSQL enforces proof shape and makes the existing receipt gate fail closed.

begin;

alter table vinterro_internal.agent_execution_receipts
  add column if not exists signature_version smallint,
  add column if not exists output_sha256 text,
  add column if not exists evidence_signature text;

do $migration$
begin
  if not exists (
    select 1
      from pg_constraint
     where conname = 'agent_execution_receipts_signature_v2_shape'
       and conrelid = 'vinterro_internal.agent_execution_receipts'::regclass
  ) then
    alter table vinterro_internal.agent_execution_receipts
      add constraint agent_execution_receipts_signature_v2_shape
      check (
        (
          signature_version is null
          and output_sha256 is null
          and evidence_signature is null
        )
        or
        (
          signature_version = 2
          and provider = 'openai-api'
          and output_sha256 is not null
          and output_sha256 ~ '^[a-f0-9]{64}$'
          and evidence_signature is not null
          and evidence_signature ~ '^[A-Za-z0-9_-]{86}$'
        )
      );
  end if;
end;
$migration$;

comment on column vinterro_internal.agent_execution_receipts.signature_version is
  'Signed execution evidence format; version 2 is Ed25519 over run, worker, request, output digest, provider, model and token accounting.';
comment on column vinterro_internal.agent_execution_receipts.output_sha256 is
  'Lowercase SHA-256 digest of the provider output; no output text is persisted.';
comment on column vinterro_internal.agent_execution_receipts.evidence_signature is
  'Canonical unpadded base64url Ed25519 signature; application verification is required before service-role insert.';

-- Existing unsigned rows remain stored but can no longer satisfy the execution gate.
-- The trigger installed by the original receipt migration continues to call this RPC.
create or replace function public.vinterro_has_agent_execution_receipt(p_run_id uuid)
returns boolean
language sql
stable
security invoker
set search_path to 'pg_catalog','public','vinterro_internal'
as $function$
  select exists (
    select 1
      from vinterro_internal.agent_execution_receipts e
      join public.vinterro_sales_worker_credentials w
        on w.worker_id = e.worker_id
     where e.run_id = p_run_id
       and w.active is true
       and w.last_seen_at is not null
       and w.last_seen_at >= e.receipt_recorded_at - interval '15 minutes'
       and e.input_tokens + e.output_tokens > 0
       and length(btrim(e.provider_request_id)) > 2
       and e.provider = 'openai-api'
       and e.signature_version = 2
       and e.output_sha256 is not null
       and e.output_sha256 ~ '^[a-f0-9]{64}$'
       and e.evidence_signature is not null
       and e.evidence_signature ~ '^[A-Za-z0-9_-]{86}$'
  );
$function$;

revoke execute on function public.vinterro_has_agent_execution_receipt(uuid)
  from public, anon, authenticated;
grant execute on function public.vinterro_has_agent_execution_receipt(uuid)
  to service_role;

-- Read-only reconciliation: return signed metadata only, never provider output text.
-- The adapter verifies Ed25519 locally with its protected public key.
create or replace function public.vinterro_agent_read_immutable_receipt(p_run_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'pg_catalog', 'pg_temp'
as $function$
declare
  v_evidence jsonb;
begin
  if coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
    raise exception 'service_role_backend_only' using errcode = '42501';
  end if;
  if p_run_id is null then
    return null;
  end if;

  select pg_catalog.jsonb_build_object(
    'run_id', r.id,
    'worker_id', e.worker_id,
    'provider', e.provider,
    'model', e.model,
    'provider_request_id', e.provider_request_id,
    'input_tokens', e.input_tokens,
    'output_tokens', e.output_tokens,
    'signature_version', e.signature_version,
    'output_sha256', e.output_sha256,
    'evidence_signature', e.evidence_signature
  ) into v_evidence
  from vinterro_internal.agent_execution_receipts e
  join public.ercan_os_runs r on r.id = e.run_id
  where r.id = p_run_id
    and r.status = 'under_review'
    and r.requested_by is not null
    and r.output ->> 'execution' = 'provider_output_awaiting_independent_review'
    and r.output ->> 'worker_id' = e.worker_id
    and r.output ->> 'provider' = e.provider
    and r.output ->> 'model' = e.model
    and r.output ->> 'provider_request_id' = e.provider_request_id
    and r.output ->> 'input_tokens' = e.input_tokens::text
    and r.output ->> 'output_tokens' = e.output_tokens::text
    and r.output ->> 'signature_version' = '2'
    and r.output ->> 'output_sha256' = e.output_sha256
    and e.provider = 'openai-api'
    and e.input_tokens + e.output_tokens > 0
    and e.signature_version = 2
    and e.output_sha256 ~ '^[a-f0-9]{64}$'
    and e.evidence_signature ~ '^[A-Za-z0-9_-]{86}$'
  limit 1;

  return v_evidence;
end;
$function$;

revoke all on function public.vinterro_agent_read_immutable_receipt(uuid)
  from public, anon, authenticated;
grant execute on function public.vinterro_agent_read_immutable_receipt(uuid)
  to service_role;

commit;
