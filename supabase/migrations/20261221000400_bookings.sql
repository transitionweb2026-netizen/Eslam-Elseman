-- =============================================================================
-- 4. Booking requests (patient data)
--
-- Nobody can insert or read through the public API key. The website's server
-- validates the form and calls submit_booking() with the secret key; the function
-- applies the rate limits and the table constraints validate again.
-- =============================================================================

create table if not exists public.booking_requests (
  id                uuid primary key default gen_random_uuid(),
  name              text not null check (char_length(name) between 2 and 120),
  phone             text not null check (phone ~ '^\+?[0-9]{8,15}$'),
  preferred_contact text not null default 'whatsapp' check (preferred_contact in ('whatsapp', 'phone')),
  preferred_time    text not null default 'any' check (preferred_time in ('any', 'morning', 'evening')),
  service_id        uuid references public.services (id) on delete set null,
  -- What the patient chose, kept even if the service is renamed or deleted later.
  service_label     text not null default '' check (char_length(service_label) <= 200),
  message           text not null default '' check (char_length(message) <= 2000),
  locale            text not null default 'ar' check (locale in ('ar', 'en')),
  status            text not null default 'new' check (status in ('new', 'contacted', 'completed', 'archived')),
  admin_notes       text not null default '' check (char_length(admin_notes) <= 4000),
  -- Salted hash used only for rate limiting; cleared after 30 days.
  source_hash       text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  handled_by        uuid references auth.users (id) on delete set null
);
create index if not exists booking_requests_status_idx on public.booking_requests (status, created_at desc);
create index if not exists booking_requests_phone_idx on public.booking_requests (phone, created_at desc);
create index if not exists booking_requests_source_idx on public.booking_requests (source_hash, created_at desc);

create or replace function private.touch_booking()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  if new.status is distinct from old.status then
    new.handled_by := (select auth.uid());
  end if;
  return new;
end;
$$;
drop trigger if exists a_touch on public.booking_requests;
create trigger a_touch before update on public.booking_requests for each row execute function private.touch_booking();

create or replace function public.submit_booking(
  p_name text, p_phone text, p_preferred_contact text, p_preferred_time text,
  p_service_slug text, p_service_label text, p_message text, p_locale text, p_source_hash text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  -- One submission at a time, so parallel requests cannot slip past the limits.
  perform pg_advisory_xact_lock(hashtext('cms.submit_booking'));

  -- The same request sent twice (double click, retry) is one request.
  select b.id into v_id from public.booking_requests b
  where b.phone = p_phone and b.name = p_name and b.message = p_message and b.service_label = p_service_label
    and b.created_at > now() - interval '10 minutes'
  limit 1;
  if v_id is not null then
    return v_id;
  end if;

  if (select count(*) from public.booking_requests b
      where b.source_hash = p_source_hash and b.created_at > now() - interval '15 minutes') >= 5
    or (select count(*) from public.booking_requests b
        where b.phone = p_phone and b.created_at > now() - interval '1 hour') >= 3
    or (select count(*) from public.booking_requests b where b.created_at > now() - interval '1 hour') >= 200
  then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;

  update public.booking_requests set source_hash = null
  where source_hash is not null and created_at < now() - interval '30 days';

  insert into public.booking_requests (
    name, phone, preferred_contact, preferred_time, service_id, service_label, message, locale, source_hash
  ) values (
    p_name, p_phone, p_preferred_contact, p_preferred_time,
    (select s.id from public.services s where s.slug = p_service_slug), p_service_label, p_message, p_locale, p_source_hash
  )
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.submit_booking(text, text, text, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.submit_booking(text, text, text, text, text, text, text, text, text) to service_role;
