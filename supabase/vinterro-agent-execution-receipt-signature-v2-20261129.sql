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

commit;
