begin;

update public.ercan_os_connectors
set endpoint='https://graph.instagram.com',
    status=case when credential_id is null then 'needs_authorization' else status end,
    config=config || jsonb_build_object(
      'username','draganddrop.select',
      'workspace_id','e6069100-5385-403d-9963-78f6c0fba997',
      'graph_version','v27.0',
      'oauth_provider','instagram_login',
      'oauth_scopes',jsonb_build_array(
        'instagram_business_basic',
        'instagram_business_content_publishing',
        'instagram_business_manage_comments',
        'instagram_business_manage_messages'
      ),
      'recipient_mode','igsid_only',
      'approval_action','external.instagram_dm',
      'message_max_chars',1000
    ),
    capabilities=array['profile.read','conversations.read','dm.send']::text[],
    updated_at=now()
where organization_id='1805532c-8bbe-4280-8164-dac244ed46b4'::uuid
  and name='Instagram Direct — @draganddrop.select'
  and provider='instagram';

insert into public.ercan_os_connectors
  (organization_id,name,provider,kind,endpoint,status,config,capabilities,created_by)
select
  '1805532c-8bbe-4280-8164-dac244ed46b4'::uuid,
  'Instagram Direct — @draganddrop.select',
  'instagram',
  'rest',
  'https://graph.instagram.com',
  'needs_authorization',
  jsonb_build_object(
    'username','draganddrop.select',
    'workspace_id','e6069100-5385-403d-9963-78f6c0fba997',
    'graph_version','v27.0',
    'oauth_provider','instagram_login',
    'oauth_scopes',jsonb_build_array(
      'instagram_business_basic',
      'instagram_business_content_publishing',
      'instagram_business_manage_comments',
      'instagram_business_manage_messages'
    ),
    'recipient_mode','igsid_only',
    'approval_action','external.instagram_dm',
    'message_max_chars',1000
  ),
  array['profile.read','conversations.read','dm.send']::text[],
  '4980d1f6-3dd5-4a8c-8d76-7b8d0450d217'::uuid
where not exists (
  select 1 from public.ercan_os_connectors
  where organization_id='1805532c-8bbe-4280-8164-dac244ed46b4'::uuid
    and name='Instagram Direct — @draganddrop.select'
    and provider='instagram'
);

commit;
