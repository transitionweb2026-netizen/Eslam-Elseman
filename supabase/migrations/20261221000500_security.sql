-- =============================================================================
-- 5. Row Level Security and privileges
--
--   anon / signed-in non-admin : SELECT on published_content and on the media used by it.
--   administrator              : content tables, media, bookings (see below).
--   service_role               : server-only scripts; bypasses RLS by design.
--
-- Two layers: privileges say which statements a role may attempt at all, policies
-- say which rows. Supabase grants broad default privileges, so they are revoked first.
-- =============================================================================

do $$
declare
  t text;
begin
  -- Every table of the CMS, without exception.
  foreach t in array array[
    'admin_users', 'media_assets', 'media_references', 'pages', 'page_sections', 'doctor_profile', 'specialties',
    'services', 'video_categories', 'videos', 'article_categories', 'articles', 'testimonials', 'faqs',
    'navigation_items', 'footer_settings', 'site_settings', 'interface_texts', 'published_content',
    'content_revisions', 'seed_log', 'booking_requests'
  ]
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on table public.%I from anon, authenticated', t);
    execute format('grant all on table public.%I to service_role', t);
  end loop;

  -- Full editing.
  foreach t in array array[
    'page_sections', 'specialties', 'services', 'video_categories', 'videos', 'article_categories', 'articles',
    'testimonials', 'faqs', 'navigation_items', 'media_assets'
  ]
  loop
    execute format('grant select, insert, update, delete on table public.%I to authenticated', t);
    execute format('drop policy if exists "admins read" on public.%I', t);
    execute format('create policy "admins read" on public.%I for select to authenticated using ((select private.is_admin()))', t);
    execute format('drop policy if exists "admins insert" on public.%I', t);
    execute format('create policy "admins insert" on public.%I for insert to authenticated with check ((select private.is_admin()))', t);
    execute format('drop policy if exists "admins update" on public.%I', t);
    execute format('create policy "admins update" on public.%I for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', t);
    execute format('drop policy if exists "admins delete" on public.%I', t);
    execute format('create policy "admins delete" on public.%I for delete to authenticated using ((select private.is_admin()))', t);
  end loop;

  -- The six pages and the single-row tables: edited, never added or removed.
  foreach t in array array['pages', 'doctor_profile', 'footer_settings', 'site_settings', 'interface_texts']
  loop
    execute format('grant select, update on table public.%I to authenticated', t);
    execute format('drop policy if exists "admins read" on public.%I', t);
    execute format('create policy "admins read" on public.%I for select to authenticated using ((select private.is_admin()))', t);
    execute format('drop policy if exists "admins update" on public.%I', t);
    execute format('create policy "admins update" on public.%I for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', t);
  end loop;

  -- Written by triggers and functions only.
  foreach t in array array['media_references', 'content_revisions', 'seed_log', 'admin_users']
  loop
    execute format('grant select on table public.%I to authenticated', t);
    execute format('drop policy if exists "admins read" on public.%I', t);
    execute format('create policy "admins read" on public.%I for select to authenticated using ((select private.is_admin()))', t);
  end loop;
end
$$;

-- ---------- Published content: public, read only ----------
grant select on table public.published_content to anon, authenticated;
drop policy if exists "anyone reads published content" on public.published_content;
create policy "anyone reads published content" on public.published_content for select to anon, authenticated using (true);

-- ---------- Media used by published content: public columns, read only ----------
create or replace function private.is_media_public(p_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.media_references r where r.media_id = p_id and r.scope = 'published');
$$;

grant select (
  id, kind, storage_path, mime_type, width, height, blur_data_url, alt_ar, alt_en, position, mirror_rtl, is_demo,
  credit_creator, credit_license, credit_source, created_at
) on table public.media_assets to anon;
drop policy if exists "anyone reads published media" on public.media_assets;
create policy "anyone reads published media" on public.media_assets for select to anon, authenticated
  using (private.is_media_public(id));

-- ---------- Bookings: administrators read, update the status and notes, delete ----------
grant select, delete on table public.booking_requests to authenticated;
grant update (status, admin_notes) on table public.booking_requests to authenticated;
drop policy if exists "admins read" on public.booking_requests;
create policy "admins read" on public.booking_requests for select to authenticated using ((select private.is_admin()));
drop policy if exists "admins update" on public.booking_requests;
create policy "admins update" on public.booking_requests for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists "admins delete" on public.booking_requests;
create policy "admins delete" on public.booking_requests for delete to authenticated using ((select private.is_admin()));

-- ---------- Views ----------
revoke all on public.content_snapshot, public.content_index from anon, authenticated;
grant select on public.content_snapshot, public.content_index to authenticated, service_role;

-- ---------- Functions ----------
revoke all on all functions in schema private from public;
grant execute on function private.is_admin() to anon, authenticated, service_role;
grant execute on function private.is_media_public(uuid) to anon, authenticated, service_role;
grant execute on function private.internal_columns() to authenticated, service_role;

do $$
declare
  f text;
begin
  foreach f in array array[
    'public.publish_content(text, uuid[])', 'public.unpublish_content(text, uuid[])',
    'public.reorder_content(text, uuid[])', 'public.restore_revision(uuid)', 'public.delete_media(uuid, boolean)',
    'public.replace_media(uuid, text, text, text, bigint, integer, integer, text)', 'public.undo_media_replacement(uuid)'
  ]
  loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end
$$;
