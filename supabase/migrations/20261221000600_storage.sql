-- =============================================================================
-- 6. Storage
--
-- One public bucket. "Public" means a file can be downloaded by its exact address
-- (needed by the website and its image optimiser); it cannot be listed, uploaded,
-- replaced or deleted without being an administrator. File names contain a random
-- id, so the address of an unpublished file cannot be guessed.
--
--   images/<random id>/<file>     videos/<random id>/<file>
--   covers/<random id>/<file>     documents/<random id>/<file>
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 209715200,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm', 'video/quicktime', 'application/pdf']
)
on conflict (id) do nothing;

drop policy if exists "cms admins list media files" on storage.objects;
create policy "cms admins list media files" on storage.objects for select to authenticated
  using (bucket_id = 'media' and (select private.is_admin()));

drop policy if exists "cms admins upload media files" on storage.objects;
create policy "cms admins upload media files" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'media'
    and (select private.is_admin())
    and split_part(name, '/', 1) = any (array['images', 'videos', 'covers', 'documents'])
  );

drop policy if exists "cms admins replace media files" on storage.objects;
create policy "cms admins replace media files" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select private.is_admin()))
  with check (
    bucket_id = 'media'
    and (select private.is_admin())
    and split_part(name, '/', 1) = any (array['images', 'videos', 'covers', 'documents'])
  );

drop policy if exists "cms admins delete media files" on storage.objects;
create policy "cms admins delete media files" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select private.is_admin()));
