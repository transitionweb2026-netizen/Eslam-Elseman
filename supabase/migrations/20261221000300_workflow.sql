-- =============================================================================
-- 3. Draft, publish, history and media safeguards
-- =============================================================================

-- Content type names used by the application -> table.
create or replace function private.entity_table(p_type text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_type
    when 'page'             then 'pages'
    when 'section'          then 'page_sections'
    when 'doctor'           then 'doctor_profile'
    when 'specialty'        then 'specialties'
    when 'service'          then 'services'
    when 'video_category'   then 'video_categories'
    when 'video'            then 'videos'
    when 'article_category' then 'article_categories'
    when 'article'          then 'articles'
    when 'testimonial'      then 'testimonials'
    when 'faq'              then 'faqs'
    when 'navigation'       then 'navigation_items'
    when 'footer'           then 'footer_settings'
    when 'settings'         then 'site_settings'
    when 'texts'            then 'interface_texts'
  end;
$$;

-- Bookkeeping and private columns that never leave the working copy.
create or replace function private.internal_columns()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array[
    'singleton', 'sort_order', 'seed_key', 'status', 'version', 'published_version', 'published_at',
    'created_at', 'updated_at', 'created_by', 'updated_by', 'sections_revision', 'consent_note'
  ];
$$;

create or replace function private.row_label(p_row jsonb)
returns text
language sql
immutable
set search_path = ''
as $$
  select left(coalesce(
    nullif(p_row ->> 'name_ar', ''), nullif(p_row ->> 'title_ar', ''), nullif(p_row ->> 'question_ar', ''),
    nullif(p_row ->> 'label_ar', ''), nullif(p_row ->> 'site_name_ar', ''), nullif(p_row ->> 'author_ar', ''),
    nullif(p_row ->> 'name', ''), nullif(p_row ->> 'type', ''), nullif(p_row ->> 'key', ''), ''
  ), 160);
$$;

-- ---------- Versioning ----------
-- status, published_version and published_at change only inside publish_content()
-- and unpublish_content(); values sent by a client are ignored.
create or replace function private.touch_content()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  bookkeeping constant text[] := array[
    'version', 'published_version', 'published_at', 'status', 'created_at', 'created_by', 'updated_at', 'updated_by'
  ];
begin
  if tg_op = 'INSERT' then
    new.version := 1;
    new.status := 'draft';
    new.published_version := null;
    new.published_at := null;
    new.created_at := now();
    new.updated_at := now();
    new.created_by := (select auth.uid());
    new.updated_by := (select auth.uid());
    return new;
  end if;

  if coalesce(current_setting('cms.publishing', true), '') = 'on' then
    return new;
  end if;

  new.id := old.id;
  new.status := old.status;
  new.published_version := old.published_version;
  new.published_at := old.published_at;
  new.created_at := old.created_at;
  new.created_by := old.created_by;
  new.version := old.version;
  if (to_jsonb(new) - bookkeeping) is distinct from (to_jsonb(old) - bookkeeping) then
    new.version := old.version + 1;
    new.updated_at := now();
    new.updated_by := (select auth.uid());
  end if;
  return new;
end;
$$;

create or replace function private.touch_section()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  bookkeeping constant text[] := array['version', 'created_at', 'updated_at', 'updated_by'];
begin
  if tg_op = 'INSERT' then
    new.version := 1;
    new.updated_by := (select auth.uid());
    return new;
  end if;
  new.id := old.id;
  new.page_id := old.page_id;
  new.type := old.type;
  new.created_at := old.created_at;
  new.version := old.version;
  if (to_jsonb(new) - bookkeeping) is distinct from (to_jsonb(old) - bookkeeping) then
    new.version := old.version + 1;
    new.updated_at := now();
    new.updated_by := (select auth.uid());
  end if;
  return new;
end;
$$;

-- A change to any section is an unpublished change of its page.
create or replace function private.bump_page()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.version = old.version then
    return null;
  end if;
  update public.pages p
  set sections_revision = p.sections_revision + 1
  where p.id = coalesce(new.page_id, old.page_id);
  return null;
end;
$$;

-- ---------- Media references ----------
-- Any media id found anywhere in a row counts as a reference, including ids inside
-- jsonb lists and article bodies.
create or replace function private.record_media_references(p_scope text, p_type text, p_id uuid, p_row jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.media_references r
  where r.scope = p_scope and r.source_type = p_type and r.source_id = p_id;

  if p_row is null then
    return;
  end if;

  insert into public.media_references (media_id, scope, source_type, source_id, label)
  select distinct m.id, p_scope, p_type, p_id, private.row_label(p_row)
  from regexp_matches(p_row::text, '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}', 'g') as found (id)
  join public.media_assets m on m.id = (found.id)[1]::uuid
  on conflict do nothing;
end;
$$;

create or replace function private.sync_draft_media()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    perform private.record_media_references('draft', tg_argv[0], old.id, null);
  else
    perform private.record_media_references('draft', tg_argv[0], new.id, to_jsonb(new));
  end if;
  return null;
end;
$$;

create or replace function private.sync_published_media()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    perform private.record_media_references('published', old.entity_type, old.entity_id, null);
  else
    perform private.record_media_references(
      'published', new.entity_type, new.entity_id,
      new.data || jsonb_build_object('__body', coalesce(new.body, 'null'::jsonb))
    );
  end if;
  return null;
end;
$$;

-- Deleting a file that is in use fails unless delete_media() was told to go ahead.
create or replace function private.guard_media_delete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(current_setting('cms.media_delete_confirmed', true), '') = old.id::text then
    return old;
  end if;
  if exists (select 1 from public.media_references r where r.media_id = old.id) then
    raise exception 'media_in_use' using errcode = 'P0001';
  end if;
  return old;
end;
$$;

create or replace function private.touch_media()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  new.created_at := old.created_at;
  new.uploaded_by := old.uploaded_by;
  return new;
end;
$$;

-- ---------- History ----------
create or replace function private.actor_name()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select coalesce(nullif(a.display_name, ''), a.email) from public.admin_users a where a.user_id = (select auth.uid())),
    'system'
  );
$$;

create or replace function private.log_revision()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_type   text := tg_argv[0];
  v_row    jsonb;
  v_action text;
begin
  if tg_op = 'DELETE' then
    v_row := to_jsonb(old);
    v_action := 'delete';
  elsif tg_op = 'INSERT' then
    v_row := to_jsonb(new);
    v_action := 'create';
  else
    if new.version = old.version then
      return null;
    end if;
    v_row := to_jsonb(new);
    -- A page whose sections changed is logged by the section itself.
    if v_type = 'page' and (to_jsonb(new) ->> 'sections_revision') is distinct from (to_jsonb(old) ->> 'sections_revision') then
      return null;
    end if;
    if (to_jsonb(new) - array['sort_order', 'version', 'updated_at', 'updated_by'])
       = (to_jsonb(old) - array['sort_order', 'version', 'updated_at', 'updated_by']) then
      v_action := 'reorder';
    else
      v_action := case when coalesce(current_setting('cms.restoring', true), '') = 'on' then 'restore' else 'update' end;
    end if;
  end if;

  insert into public.content_revisions (entity_type, entity_id, action, label, version, snapshot, actor_id, actor_name)
  values (
    v_type, (v_row ->> 'id')::uuid, v_action, private.row_label(v_row), (v_row ->> 'version')::int,
    case when v_action = 'reorder' then null else v_row end,
    (select auth.uid()), private.actor_name()
  );

  -- Keep the latest 60 entries of each item.
  delete from public.content_revisions r
  where r.id in (
    select x.id from public.content_revisions x
    where x.entity_type = v_type and x.entity_id = (v_row ->> 'id')::uuid
    order by x.created_at desc, x.version desc nulls last
    offset 60
  );
  return null;
end;
$$;

-- Deleting an item also takes it off the public site.
create or replace function private.remove_published()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.published_content c where c.entity_type = tg_argv[0] and c.entity_id = old.id;
  return null;
end;
$$;

-- Withdrawing a patient's approval, or marking a testimonial as demo content, takes
-- it off the public site in the same save: nobody has to remember to unpublish it.
create or replace function private.enforce_consent()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.status = 'published' and (new.approval_status <> 'approved' or new.approved_on is null or new.is_demo) then
    delete from public.published_content c where c.entity_type = 'testimonial' and c.entity_id = new.id;
    new.status := 'draft';
    new.published_version := null;
    new.published_at := null;
    insert into public.content_revisions (entity_type, entity_id, action, label, version, actor_id, actor_name)
    values ('testimonial', new.id, 'unpublish', private.row_label(to_jsonb(new)), new.version, (select auth.uid()), private.actor_name());
  end if;
  return new;
end;
$$;

-- ---------- Attach the triggers ----------
do $$
declare
  e text;
  t text;
begin
  foreach e in array array[
    'page', 'doctor', 'specialty', 'service', 'video_category', 'video', 'article_category', 'article',
    'testimonial', 'faq', 'navigation', 'footer', 'settings', 'texts'
  ]
  loop
    t := private.entity_table(e);
    execute format('drop trigger if exists a_touch on public.%I', t);
    execute format('create trigger a_touch before insert or update on public.%I for each row execute function private.touch_content()', t);
    execute format('drop trigger if exists b_media on public.%I', t);
    execute format('create trigger b_media after insert or update or delete on public.%I for each row execute function private.sync_draft_media(%L)', t, e);
    execute format('drop trigger if exists c_history on public.%I', t);
    execute format('create trigger c_history after insert or update or delete on public.%I for each row execute function private.log_revision(%L)', t, e);
    execute format('drop trigger if exists d_unpublish on public.%I', t);
    execute format('create trigger d_unpublish after delete on public.%I for each row execute function private.remove_published(%L)', t, e);
  end loop;
end
$$;

-- Runs after a_touch (triggers of one kind run in name order), which keeps status as it was.
drop trigger if exists b_consent on public.testimonials;
create trigger b_consent before update on public.testimonials for each row execute function private.enforce_consent();

drop trigger if exists a_touch on public.page_sections;
create trigger a_touch before insert or update on public.page_sections for each row execute function private.touch_section();
drop trigger if exists b_media on public.page_sections;
create trigger b_media after insert or update or delete on public.page_sections for each row execute function private.sync_draft_media('section');
drop trigger if exists c_history on public.page_sections;
create trigger c_history after insert or update or delete on public.page_sections for each row execute function private.log_revision('section');
drop trigger if exists d_page on public.page_sections;
create trigger d_page after insert or update or delete on public.page_sections for each row execute function private.bump_page();

drop trigger if exists a_media on public.published_content;
create trigger a_media after insert or update or delete on public.published_content for each row execute function private.sync_published_media();

drop trigger if exists a_guard on public.media_assets;
create trigger a_guard before delete on public.media_assets for each row execute function private.guard_media_delete();
drop trigger if exists b_touch on public.media_assets;
create trigger b_touch before update on public.media_assets for each row execute function private.touch_media();

-- ---------- Snapshot: the working copy in its public shape ----------
-- Publishing copies rows of this view; the draft preview reads it directly. Both
-- therefore always show exactly the same thing. security_invoker keeps RLS in force.
create or replace view public.content_snapshot
with (security_invoker = true)
as
  select 'page'::text as entity_type, p.id as entity_id, p.sort_order,
         (to_jsonb(p) - private.internal_columns()) || jsonb_build_object('sections', coalesce((
           select jsonb_agg(
             jsonb_build_object('id', s.id, 'type', s.type, 'surface', s.surface, 'data', s.data)
             order by s.sort_order, s.created_at, s.id
           )
           from public.page_sections s
           where s.page_id = p.id and s.is_visible
         ), '[]'::jsonb)) as data,
         null::jsonb as body
  from public.pages p
  union all
  select 'doctor', d.id, d.sort_order, to_jsonb(d) - private.internal_columns(), null from public.doctor_profile d
  union all
  select 'specialty', x.id, x.sort_order, to_jsonb(x) - private.internal_columns(), null from public.specialties x where x.is_enabled
  union all
  select 'service', x.id, x.sort_order, to_jsonb(x) - private.internal_columns(), null from public.services x
  union all
  select 'video_category', x.id, x.sort_order, to_jsonb(x) - private.internal_columns(), null from public.video_categories x
  union all
  select 'video', x.id, x.sort_order, to_jsonb(x) - private.internal_columns(), null from public.videos x
  union all
  select 'article_category', x.id, x.sort_order, to_jsonb(x) - private.internal_columns(), null from public.article_categories x
  union all
  select 'article', x.id, x.sort_order,
         (to_jsonb(x) - private.internal_columns() - array['body_ar', 'body_en'])
           || jsonb_build_object('has_body_ar', x.body_ar is not null, 'has_body_en', x.body_en is not null),
         jsonb_build_object('ar', x.body_ar, 'en', x.body_en)
  from public.articles x
  union all
  -- Only testimonials the patient has approved can ever appear here.
  select 'testimonial', x.id, x.sort_order, to_jsonb(x) - private.internal_columns(), null
  from public.testimonials x
  where x.approval_status = 'approved' and x.approved_on is not null
  union all
  select 'faq', x.id, x.sort_order, to_jsonb(x) - private.internal_columns(), null from public.faqs x where x.is_enabled
  union all
  select 'navigation', x.id, x.sort_order, to_jsonb(x) - private.internal_columns(), null from public.navigation_items x where x.is_enabled
  union all
  select 'footer', x.id, x.sort_order, to_jsonb(x) - private.internal_columns(), null from public.footer_settings x
  union all
  select 'settings', x.id, x.sort_order, to_jsonb(x) - private.internal_columns(), null from public.site_settings x
  union all
  select 'texts', x.id, x.sort_order, to_jsonb(x) - private.internal_columns(), null from public.interface_texts x;

-- One line per item for the dashboard and the list of unpublished changes.
create or replace view public.content_index
with (security_invoker = true)
as
  select 'page'::text as entity_type, id as entity_id, label_ar, label_en, status, version, published_version,
         (version is distinct from published_version) as has_changes, is_demo, updated_at, published_at from public.pages
  union all select 'doctor', id, name_ar, name_en, status, version, published_version, version is distinct from published_version, is_demo, updated_at, published_at from public.doctor_profile
  union all select 'specialty', id, name_ar, name_en, status, version, published_version, version is distinct from published_version, is_demo, updated_at, published_at from public.specialties
  union all select 'service', id, name_ar, name_en, status, version, published_version, version is distinct from published_version, is_demo, updated_at, published_at from public.services
  union all select 'video_category', id, name_ar, name_en, status, version, published_version, version is distinct from published_version, is_demo, updated_at, published_at from public.video_categories
  union all select 'video', id, title_ar, title_en, status, version, published_version, version is distinct from published_version, is_demo, updated_at, published_at from public.videos
  union all select 'article_category', id, name_ar, name_en, status, version, published_version, version is distinct from published_version, is_demo, updated_at, published_at from public.article_categories
  union all select 'article', id, title_ar, title_en, status, version, published_version, version is distinct from published_version, is_demo, updated_at, published_at from public.articles
  union all select 'testimonial', id, author_ar, author_en, status, version, published_version, version is distinct from published_version, is_demo, updated_at, published_at from public.testimonials
  union all select 'faq', id, question_ar, question_en, status, version, published_version, version is distinct from published_version, is_demo, updated_at, published_at from public.faqs
  union all select 'navigation', id, label_ar, label_en, status, version, published_version, version is distinct from published_version, is_demo, updated_at, published_at from public.navigation_items
  union all select 'footer', id, 'الفوتر', 'Footer', status, version, published_version, version is distinct from published_version, is_demo, updated_at, published_at from public.footer_settings
  union all select 'settings', id, 'إعدادات الموقع', 'Site settings', status, version, published_version, version is distinct from published_version, is_demo, updated_at, published_at from public.site_settings
  union all select 'texts', id, 'نصوص الواجهة', 'Interface texts', status, version, published_version, version is distinct from published_version, is_demo, updated_at, published_at from public.interface_texts;

-- ---------- Publish / unpublish ----------
create or replace function public.publish_content(p_type text, p_ids uuid[])
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_table text := private.entity_table(p_type);
  v_count integer;
begin
  perform private.require_admin();
  if v_table is null or p_type = 'section' then
    raise exception 'unknown_content_type' using errcode = '22023';
  end if;
  if p_type = 'testimonial' and exists (
    select 1 from public.testimonials t
    where t.id = any (p_ids) and (t.approval_status <> 'approved' or t.approved_on is null or t.is_demo)
  ) then
    raise exception 'testimonial_not_approved' using errcode = 'P0001';
  end if;

  -- An item that is switched off has no snapshot: publishing it takes it off the site.
  delete from public.published_content c
  where c.entity_type = p_type and c.entity_id = any (p_ids)
    and not exists (
      select 1 from public.content_snapshot s where s.entity_type = p_type and s.entity_id = c.entity_id
    );

  insert into public.published_content (entity_type, entity_id, sort_order, data, body, published_at)
  select s.entity_type, s.entity_id, s.sort_order, s.data, s.body, now()
  from public.content_snapshot s
  where s.entity_type = p_type and s.entity_id = any (p_ids)
  on conflict (entity_type, entity_id) do update
    set sort_order = excluded.sort_order, data = excluded.data, body = excluded.body, published_at = excluded.published_at;

  perform set_config('cms.publishing', 'on', true);
  execute format(
    'update public.%I set status = ''published'', published_version = version, published_at = now() where id = any ($1)', v_table
  ) using p_ids;
  get diagnostics v_count = row_count;
  perform set_config('cms.publishing', '', true);

  execute format(
    'insert into public.content_revisions (entity_type, entity_id, action, label, version, actor_id, actor_name)
     select $1, t.id, ''publish'', private.row_label(to_jsonb(t)), t.version, (select auth.uid()), private.actor_name()
     from public.%I t where t.id = any ($2)', v_table
  ) using p_type, p_ids;

  return v_count;
end;
$$;

create or replace function public.unpublish_content(p_type text, p_ids uuid[])
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_table text := private.entity_table(p_type);
  v_count integer;
begin
  perform private.require_admin();
  if v_table is null or p_type in ('section', 'doctor', 'settings', 'footer', 'texts') then
    raise exception 'cannot_unpublish' using errcode = '22023';
  end if;
  if p_type = 'page' and exists (select 1 from public.pages p where p.id = any (p_ids) and p.key = 'home') then
    raise exception 'cannot_unpublish_home' using errcode = 'P0001';
  end if;

  delete from public.published_content c where c.entity_type = p_type and c.entity_id = any (p_ids);

  perform set_config('cms.publishing', 'on', true);
  execute format(
    'update public.%I set status = ''draft'', published_version = null, published_at = null where id = any ($1)', v_table
  ) using p_ids;
  get diagnostics v_count = row_count;
  perform set_config('cms.publishing', '', true);

  execute format(
    'insert into public.content_revisions (entity_type, entity_id, action, label, version, actor_id, actor_name)
     select $1, t.id, ''unpublish'', private.row_label(to_jsonb(t)), t.version, (select auth.uid()), private.actor_name()
     from public.%I t where t.id = any ($2)', v_table
  ) using p_type, p_ids;

  return v_count;
end;
$$;

-- ---------- Order ----------
-- Saves the given order in the working copy; it reaches the site when published.
create or replace function public.reorder_content(p_type text, p_ids uuid[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_table text := private.entity_table(p_type);
begin
  perform private.require_admin();
  if v_table is null then
    raise exception 'unknown_content_type' using errcode = '22023';
  end if;
  execute format(
    'update public.%I t set sort_order = o.position * 10
     from unnest($1) with ordinality as o (id, position)
     where t.id = o.id and t.sort_order is distinct from o.position * 10', v_table
  ) using p_ids;
end;
$$;

-- ---------- Restore a previous version into the working copy ----------
create or replace function public.restore_revision(p_revision uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  r         public.content_revisions;
  v_table   text;
  v_columns text;
  v_exists  boolean;
begin
  perform private.require_admin();
  select * into r from public.content_revisions where id = p_revision;
  if r.id is null or r.snapshot is null then
    raise exception 'revision_not_found' using errcode = 'P0001';
  end if;
  v_table := private.entity_table(r.entity_type);

  select string_agg(quote_ident(c.column_name), ', ' order by c.ordinal_position) into v_columns
  from information_schema.columns c
  where c.table_schema = 'public' and c.table_name = v_table and r.snapshot ? c.column_name
    and c.column_name <> all (array[
      'id', 'singleton', 'status', 'version', 'published_version', 'published_at', 'created_at', 'updated_at',
      'created_by', 'updated_by', 'sections_revision'
    ]);

  execute format('select exists (select 1 from public.%I where id = $1)', v_table) into v_exists using r.entity_id;
  perform set_config('cms.restoring', 'on', true);
  begin
    if v_exists then
      execute format(
        'update public.%1$I t set (%2$s) = (select %2$s from jsonb_populate_record(null::public.%1$I, $1)) where t.id = $2',
        v_table, v_columns
      ) using r.snapshot, r.entity_id;
    else
      execute format(
        'insert into public.%1$I (id, %2$s) select id, %2$s from jsonb_populate_record(null::public.%1$I, $1)',
        v_table, v_columns
      ) using r.snapshot;
    end if;
  exception
    when foreign_key_violation then
      raise exception 'restore_missing_reference' using errcode = 'P0001';
    when unique_violation then
      raise exception 'restore_duplicate' using errcode = 'P0001';
  end;
  perform set_config('cms.restoring', '', true);
  return r.entity_id;
end;
$$;

-- ---------- Media operations ----------
create or replace function public.delete_media(p_id uuid, p_confirmed boolean default false)
returns text[]
language plpgsql
security definer
set search_path = ''
as $$
declare
  m public.media_assets;
begin
  perform private.require_admin();
  select * into m from public.media_assets where id = p_id for update;
  if m.id is null then
    raise exception 'media_not_found' using errcode = 'P0001';
  end if;
  if not coalesce(p_confirmed, false) and exists (select 1 from public.media_references r where r.media_id = p_id) then
    raise exception 'media_in_use' using errcode = 'P0001';
  end if;
  perform set_config('cms.media_delete_confirmed', p_id::text, true);
  delete from public.media_assets where id = p_id;
  perform set_config('cms.media_delete_confirmed', '', true);
  -- The caller removes these files from Storage once the row is gone.
  return array_remove(array[m.storage_path, m.previous ->> 'storage_path'], null);
end;
$$;

create or replace function private.media_file(m public.media_assets)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select jsonb_build_object(
    'storage_path', m.storage_path, 'file_name', m.file_name, 'mime_type', m.mime_type, 'size_bytes', m.size_bytes,
    'width', m.width, 'height', m.height, 'blur_data_url', m.blur_data_url, 'is_demo', m.is_demo,
    'credit_creator', m.credit_creator, 'credit_license', m.credit_license, 'credit_source', m.credit_source
  );
$$;

-- Points the asset at a newly uploaded file. Everything that uses the asset shows the
-- new file; the previous one is kept for one undo. Returns a file that is no longer needed.
create or replace function public.replace_media(
  p_id uuid, p_storage_path text, p_file_name text, p_mime_type text, p_size_bytes bigint,
  p_width integer, p_height integer, p_blur_data_url text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  m public.media_assets;
begin
  perform private.require_admin();
  select * into m from public.media_assets where id = p_id for update;
  if m.id is null then
    raise exception 'media_not_found' using errcode = 'P0001';
  end if;
  if split_part(p_mime_type, '/', 1) <> split_part(m.mime_type, '/', 1) then
    raise exception 'media_kind_mismatch' using errcode = 'P0001';
  end if;
  update public.media_assets set
    previous = private.media_file(m),
    storage_path = p_storage_path, file_name = p_file_name, mime_type = p_mime_type, size_bytes = p_size_bytes,
    width = p_width, height = p_height, blur_data_url = p_blur_data_url,
    is_demo = false, credit_creator = null, credit_license = null, credit_source = null
  where id = p_id;
  return m.previous ->> 'storage_path';
end;
$$;

create or replace function public.undo_media_replacement(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  m public.media_assets;
begin
  perform private.require_admin();
  select * into m from public.media_assets where id = p_id for update;
  if m.id is null or m.previous is null then
    raise exception 'media_not_found' using errcode = 'P0001';
  end if;
  update public.media_assets set
    previous = private.media_file(m),
    storage_path = m.previous ->> 'storage_path', file_name = m.previous ->> 'file_name',
    mime_type = m.previous ->> 'mime_type', size_bytes = (m.previous ->> 'size_bytes')::bigint,
    width = (m.previous ->> 'width')::int, height = (m.previous ->> 'height')::int,
    blur_data_url = m.previous ->> 'blur_data_url', is_demo = coalesce((m.previous ->> 'is_demo')::boolean, false),
    credit_creator = m.previous ->> 'credit_creator', credit_license = m.previous ->> 'credit_license',
    credit_source = m.previous ->> 'credit_source'
  where id = p_id;
end;
$$;
