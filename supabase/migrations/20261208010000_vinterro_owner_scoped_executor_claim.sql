-- Owner-scoped atomic claim for the explicit one-shot executor.
-- The authenticated owner and their current organization memberships are
-- supplied by the trusted Edge Function after AAL2 verification. The RPC
-- repeats the owner/org checks inside the same transaction as the row claim.

create or replace function public.vinterro_agent_claim_owner_scoped_run(
  p_run_id uuid,
  p_worker_id text,
  p_owner_id uuid,
  p_organization_ids uuid[]
)
returns uuid
language plpgsql
security definer
set search_path to 'pg_catalog', 'public', 'pg_temp'
as $function$
declare
  v_run public.ercan_os_runs%rowtype;
  v_now timestamptz := pg_catalog.now();
begin
  if coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
    raise exception 'service_role_backend_only' using errcode = '42501';
  end if;

  if p_run_id is null
    or p_owner_id is null
    or p_worker_id is null
    or length(btrim(p_worker_id)) < 3
    or coalesce(pg_catalog.cardinality(p_organization_ids), 0) = 0
  then
    raise exception 'explicit_run_owner_worker_scope_required' using errcode = '22023';
  end if;

  if not vinterro_internal.sales_worker_authorized(p_worker_id) then
    raise exception 'worker_token_invalid' using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.vinterro_sales_worker_credentials w
    where w.worker_id = p_worker_id
      and w.active is true
      and 'agent.execute' = any(w.capabilities)
      and w.last_seen_at between v_now - interval '3 minutes' and v_now
  ) then
    raise exception 'verified_agent_worker_not_ready' using errcode = '42501';
  end if;

  -- Exact run ID + authenticated owner + one of that owner's memberships.
  -- All checks occur before the row is locked and transitioned to running.
  select r.* into v_run
  from public.ercan_os_runs r
  where r.id = p_run_id
    and r.status = 'queued'
    and r.requested_by = p_owner_id
    and r.organization_id = any(p_organization_ids)
    and r.completed_at is null
    and r.created_at between v_now - interval '10 minutes' and v_now
    and pg_catalog.jsonb_typeof(r.output) = 'object'
    and r.output ->> 'decision' = 'allow'
    and r.output ->> 'requested_action' = 'read'
    and r.output ->> 'execution' = 'not_started'
    and r.output ->> 'operator_mfa_aal' = 'aal2'
    and r.output ->> 'operator_mfa_verified_at' is not null
    and exists (
      select 1
      from public.ercan_os_memberships m
      join auth.users u on u.id = m.user_id
      where m.user_id = p_owner_id
        and m.organization_id = r.organization_id
        and m.role = 'owner'
        and u.email_confirmed_at is not null
    )
  for update of r skip locked;

  if not found then
    -- Foreign-owner, foreign-organization, stale, unapproved, already claimed
    -- and concurrent requests return NULL without changing any run.
    return null;
  end if;

  update public.ercan_os_runs r
  set status = 'running',
      output = coalesce(r.output, '{}'::jsonb) ||
        pg_catalog.jsonb_build_object(
          'execution', 'claimed_by_verified_worker',
          'worker_id', p_worker_id,
          'claim_at', v_now
        ),
      trace = coalesce(r.trace, '[]'::jsonb) ||
        pg_catalog.jsonb_build_array(
          pg_catalog.jsonb_build_object(
            'event', 'verified_operator_worker_claim',
            'worker_id', p_worker_id,
            'at', v_now
          )
        )
  where r.id = v_run.id
    and r.status = 'queued'
    and r.requested_by = p_owner_id
    and r.organization_id = any(p_organization_ids);

  if not found then
    return null;
  end if;

  return v_run.id;
end;
$function$;

revoke all on function public.vinterro_agent_claim_owner_scoped_run(uuid, text, uuid, uuid[]) from public, anon, authenticated;
grant execute on function public.vinterro_agent_claim_owner_scoped_run(uuid, text, uuid, uuid[]) to service_role;

comment on function public.vinterro_agent_claim_owner_scoped_run(uuid, text, uuid, uuid[])
  is 'Atomically claims one explicit synthetic read-only run only for the AAL2-authenticated owner and their owner organization memberships.';
