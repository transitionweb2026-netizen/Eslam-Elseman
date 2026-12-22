-- =============================================================================
-- 2. Content tables (working copies)
--
-- Conventions
--   * Every translatable value is a pair of independent columns: <field>_ar and
--     <field>_en. Saving one language never touches the other. Inside jsonb the
--     same rule applies to keys.
--   * These tables hold the WORKING COPY and are readable by administrators only.
--     Visitors read public.published_content, which only publish_content() writes.
--   * jsonb is used only for small ordered lists owned by one row (steps, FAQs of
--     a procedure, items of a section). Anything shared is a table with a foreign key.
-- =============================================================================

-- ---------- Media ----------
create table if not exists public.media_assets (
  id             uuid primary key default gen_random_uuid(),
  kind           text not null check (kind in ('image', 'video', 'document')),
  category       text not null default 'general'
                 check (category in ('general', 'cover', 'service', 'specialty', 'article', 'hero', 'doctor', 'brand')),
  storage_path   text not null unique,
  -- The file before the last replacement, kept so a replacement can be undone.
  previous       jsonb,
  file_name      text not null,
  title          text,
  mime_type      text not null,
  size_bytes     bigint not null check (size_bytes >= 0),
  width          integer check (width > 0),
  height         integer check (height > 0),
  blur_data_url  text check (length(blur_data_url) < 6000),
  alt_ar         text not null default '',
  alt_en         text not null default '',
  -- CSS object-position used when the image is cropped, e.g. '50% 24%'.
  position       text not null default '50% 50%' check (position ~ '^\d{1,3}(\.\d+)?% \d{1,3}(\.\d+)?%$'),
  mirror_rtl     boolean not null default false,
  is_demo        boolean not null default false,
  credit_creator text,
  credit_license text,
  credit_source  text,
  seed_key       text unique,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  uploaded_by    uuid references auth.users (id) on delete set null
);
create index if not exists media_assets_created_idx on public.media_assets (created_at desc);
create index if not exists media_assets_kind_idx on public.media_assets (kind, category);

-- Where each file is used. Maintained by triggers; drives deletion safeguards and
-- decides which media rows visitors may read.
create table if not exists public.media_references (
  media_id    uuid not null references public.media_assets (id) on delete cascade,
  scope       text not null check (scope in ('draft', 'published')),
  source_type text not null,
  source_id   uuid not null,
  label       text not null default '',
  primary key (media_id, scope, source_type, source_id)
);
create index if not exists media_references_source_idx on public.media_references (source_type, source_id, scope);

-- ---------- Pages and sections ----------
create table if not exists public.pages (
  id                 uuid primary key default gen_random_uuid(),
  key                text not null unique check (key in ('home', 'about', 'services', 'videos', 'articles', 'contact')),
  label_ar           text not null default '',
  label_en           text not null default '',
  seo_title_ar       text not null default '',
  seo_title_en       text not null default '',
  seo_description_ar text not null default '',
  seo_description_en text not null default '',
  og_title_ar        text not null default '',
  og_title_en        text not null default '',
  og_description_ar  text not null default '',
  og_description_en  text not null default '',
  og_image_id        uuid references public.media_assets (id) on delete set null,
  canonical_ar       text not null default '',
  canonical_en       text not null default '',
  twitter_card       text not null default 'summary_large_image' check (twitter_card in ('summary', 'summary_large_image')),
  noindex            boolean not null default false,
  structured_data    boolean not null default true,
  -- Bumped by page_sections so that a section edit counts as a change to its page.
  sections_revision  integer not null default 0
);

create table if not exists public.page_sections (
  id         uuid primary key default gen_random_uuid(),
  page_id    uuid not null references public.pages (id) on delete cascade,
  type       text not null check (type ~ '^[a-z_]{3,40}$'),
  name       text not null default '',
  surface    text not null default '' check (surface in ('', 'ivory', 'bone', 'lemon', 'gold', 'ink')),
  is_visible boolean not null default true,
  -- Internal mark: temporary content that still needs the doctor's review.
  is_demo    boolean not null default false,
  sort_order integer not null default 0,
  data       jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  version    integer not null default 1,
  seed_key   text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
create index if not exists page_sections_page_idx on public.page_sections (page_id, sort_order);

-- ---------- Doctor ----------
create table if not exists public.doctor_profile (
  id                  uuid primary key default gen_random_uuid(),
  singleton           boolean not null default true unique check (singleton),
  name_ar             text not null default '',
  name_en             text not null default '',
  short_name_ar       text not null default '',
  short_name_en       text not null default '',
  specialty_ar        text not null default '',
  specialty_en        text not null default '',
  title_ar            text not null default '',
  title_en            text not null default '',
  bio_short_ar        text not null default '',
  bio_short_en        text not null default '',
  bio_full_ar         text not null default '',
  bio_full_en         text not null default '',
  portrait_id         uuid references public.media_assets (id) on delete set null,
  -- True while the portrait is a stand-in and not a photo of the doctor.
  portrait_is_standin boolean not null default true,
  gallery             jsonb not null default '[]'::jsonb check (jsonb_typeof(gallery) = 'array'),
  years_of_experience integer check (years_of_experience between 1 and 80),
  -- Ordered lists of { id, text_ar, text_en, period }.
  qualifications      jsonb not null default '[]'::jsonb check (jsonb_typeof(qualifications) = 'array'),
  education           jsonb not null default '[]'::jsonb check (jsonb_typeof(education) = 'array'),
  experience          jsonb not null default '[]'::jsonb check (jsonb_typeof(experience) = 'array'),
  memberships         jsonb not null default '[]'::jsonb check (jsonb_typeof(memberships) = 'array'),
  hospitals           jsonb not null default '[]'::jsonb check (jsonb_typeof(hospitals) = 'array'),
  expertise           jsonb not null default '[]'::jsonb check (jsonb_typeof(expertise) = 'array'),
  achievements        jsonb not null default '[]'::jsonb check (jsonb_typeof(achievements) = 'array')
);

-- ---------- Specialties and services ----------
create table if not exists public.specialties (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_ar        text not null default '',
  name_en        text not null default '',
  description_ar text not null default '',
  description_en text not null default '',
  icon           text not null default '',
  image_id       uuid references public.media_assets (id) on delete set null,
  is_enabled     boolean not null default true
);

create table if not exists public.services (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  specialty_id   uuid references public.specialties (id) on delete restrict,
  -- Stays false until the doctor confirms the procedure is offered.
  is_confirmed   boolean not null default false,
  name_ar        text not null default '',
  name_en        text not null default '',
  summary_ar     text not null default '',
  summary_en     text not null default '',
  overview_ar    text not null default '',
  overview_en    text not null default '',
  steps_ar       text[] not null default '{}',
  steps_en       text[] not null default '{}',
  benefits_ar    text[] not null default '{}',
  benefits_en    text[] not null default '{}',
  anaesthesia_ar text not null default '',
  anaesthesia_en text not null default '',
  duration_ar    text not null default '',
  duration_en    text not null default '',
  stay_ar        text not null default '',
  stay_en        text not null default '',
  recovery_ar    text not null default '',
  recovery_en    text not null default '',
  faqs           jsonb not null default '[]'::jsonb check (jsonb_typeof(faqs) = 'array'),
  image_id       uuid references public.media_assets (id) on delete set null,
  gallery        jsonb not null default '[]'::jsonb check (jsonb_typeof(gallery) = 'array'),
  cta_label_ar   text not null default '',
  cta_label_en   text not null default '',
  cta_href       text not null default ''
);
create index if not exists services_specialty_idx on public.services (specialty_id);

-- ---------- Videos ----------
create table if not exists public.video_categories (
  id      uuid primary key default gen_random_uuid(),
  slug    text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_ar text not null default '',
  name_en text not null default ''
);

create table if not exists public.videos (
  id                 uuid primary key default gen_random_uuid(),
  slug               text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category_id        uuid references public.video_categories (id) on delete restrict,
  title_ar           text not null default '',
  title_en           text not null default '',
  description_ar     text not null default '',
  description_en     text not null default '',
  source_type        text not null default 'none' check (source_type in ('none', 'youtube', 'shorts', 'external', 'upload')),
  source_url         text not null default '',
  file_id            uuid references public.media_assets (id) on delete set null,
  orientation        text not null default 'auto' check (orientation in ('auto', 'portrait', 'landscape')),
  cover_id           uuid references public.media_assets (id) on delete set null,
  duration           text not null default '' check (duration ~ '^(\d{1,2}:)?\d{1,2}:\d{2}$' or duration = ''),
  service_id         uuid references public.services (id) on delete set null,
  is_featured        boolean not null default false,
  seo_title_ar       text not null default '',
  seo_title_en       text not null default '',
  seo_description_ar text not null default '',
  seo_description_en text not null default ''
);
create index if not exists videos_category_idx on public.videos (category_id);
create index if not exists videos_service_idx on public.videos (service_id);

-- ---------- Articles ----------
create table if not exists public.article_categories (
  id      uuid primary key default gen_random_uuid(),
  slug    text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_ar text not null default '',
  name_en text not null default ''
);

create table if not exists public.articles (
  id                 uuid primary key default gen_random_uuid(),
  slug_ar            text not null unique check (slug_ar <> '' and slug_ar !~ '[/?#\s%]'),
  slug_en            text not null unique check (slug_en ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category_id        uuid references public.article_categories (id) on delete restrict,
  service_id         uuid references public.services (id) on delete set null,
  title_ar           text not null default '',
  title_en           text not null default '',
  excerpt_ar         text not null default '',
  excerpt_en         text not null default '',
  points_ar          text[] not null default '{}',
  points_en          text[] not null default '{}',
  -- Structured editor documents (never HTML); rendered by a whitelist renderer.
  body_ar            jsonb,
  body_en            jsonb,
  image_id           uuid references public.media_assets (id) on delete set null,
  thumbnail_id       uuid references public.media_assets (id) on delete set null,
  tags_ar            text[] not null default '{}',
  tags_en            text[] not null default '{}',
  author_ar          text not null default '',
  author_en          text not null default '',
  published_on       date,
  reading_minutes    integer check (reading_minutes between 1 and 120),
  is_featured        boolean not null default false,
  seo_title_ar       text not null default '',
  seo_title_en       text not null default '',
  seo_description_ar text not null default '',
  seo_description_en text not null default '',
  canonical_ar       text not null default '',
  canonical_en       text not null default '',
  og_image_id        uuid references public.media_assets (id) on delete set null,
  noindex            boolean not null default false
);
create index if not exists articles_category_idx on public.articles (category_id);
create index if not exists articles_service_idx on public.articles (service_id);

-- ---------- Testimonials ----------
-- Real patients only. A row can be published only when it is approved AND carries
-- the date of the patient's approval (checked here and again in publish_content).
create table if not exists public.testimonials (
  id              uuid primary key default gen_random_uuid(),
  kind            text not null check (kind in ('written', 'video')),
  quote_ar        text not null default '',
  quote_en        text not null default '',
  title_ar        text not null default '',
  title_en        text not null default '',
  -- How the patient agreed to be credited, e.g. a first name or initials.
  author_ar       text not null default '',
  author_en       text not null default '',
  source_url      text not null default '',
  file_id         uuid references public.media_assets (id) on delete set null,
  orientation     text not null default 'auto' check (orientation in ('auto', 'portrait', 'landscape')),
  cover_id        uuid references public.media_assets (id) on delete set null,
  service_id      uuid references public.services (id) on delete set null,
  approval_status text not null default 'pending' check (approval_status in ('pending', 'approved', 'withdrawn')),
  approved_on     date,
  -- Private: where the signed consent is kept. Never copied to published_content.
  consent_note    text not null default '',
  constraint testimonials_approval_needs_date check (approval_status <> 'approved' or approved_on is not null)
);

-- ---------- FAQs ----------
create table if not exists public.faqs (
  id          uuid primary key default gen_random_uuid(),
  question_ar text not null default '',
  question_en text not null default '',
  answer_ar   text not null default '',
  answer_en   text not null default '',
  -- Pages whose FAQ blocks show this question.
  pages       text[] not null default '{contact}'
              check (pages <@ array['home', 'about', 'services', 'videos', 'articles', 'contact']),
  is_enabled  boolean not null default true
);

-- ---------- Navigation, footer, settings, interface texts ----------
create table if not exists public.navigation_items (
  id         uuid primary key default gen_random_uuid(),
  location   text not null check (location in ('header', 'footer', 'button')),
  label_ar   text not null default '',
  label_en   text not null default '',
  href       text not null default '',
  is_enabled boolean not null default true
);

create table if not exists public.footer_settings (
  id              uuid primary key default gen_random_uuid(),
  singleton       boolean not null default true unique check (singleton),
  tagline_ar      text not null default '',
  tagline_en      text not null default '',
  pages_title_ar  text not null default '',
  pages_title_en  text not null default '',
  contact_title_ar text not null default '',
  contact_title_en text not null default '',
  wordmark_ar     text not null default '',
  wordmark_en     text not null default '',
  copyright_ar    text not null default '',
  copyright_en    text not null default '',
  disclaimer_ar   text not null default '',
  disclaimer_en   text not null default '',
  button_label_ar text not null default '',
  button_label_en text not null default '',
  button_href     text not null default '',
  show_button     boolean not null default true,
  show_wordmark   boolean not null default true,
  show_credits    boolean not null default true,
  credits_title_ar text not null default '',
  credits_title_en text not null default '',
  credits_note_ar text not null default '',
  credits_note_en text not null default ''
);

create table if not exists public.site_settings (
  id                 uuid primary key default gen_random_uuid(),
  singleton          boolean not null default true unique check (singleton),
  site_name_ar       text not null default '',
  site_name_en       text not null default '',
  brand_line_ar      text not null default '',
  brand_line_en      text not null default '',
  logo_mark_id       uuid references public.media_assets (id) on delete set null,
  logo_symbol_id     uuid references public.media_assets (id) on delete set null,
  favicon_id         uuid references public.media_assets (id) on delete set null,
  seo_title_ar       text not null default '',
  seo_title_en       text not null default '',
  seo_description_ar text not null default '',
  seo_description_en text not null default '',
  og_image_id        uuid references public.media_assets (id) on delete set null,
  phones             text[] not null default '{}',
  whatsapp           text not null default '' check (whatsapp ~ '^\d{8,15}$' or whatsapp = ''),
  email              text not null default '',
  address_ar         text not null default '',
  address_en         text not null default '',
  hours_ar           text not null default '',
  hours_en           text not null default '',
  map_url            text not null default '',
  latitude           double precision check (latitude between -90 and 90),
  longitude          double precision check (longitude between -180 and 180),
  facebook_url       text not null default '',
  instagram_url      text not null default '',
  youtube_url        text not null default '',
  tiktok_url         text not null default '',
  booking_enabled    boolean not null default true,
  booking_save       boolean not null default true,
  booking_whatsapp   boolean not null default true,
  default_locale     text not null default 'ar' check (default_locale in ('ar', 'en')),
  english_enabled    boolean not null default true,
  color_primary      text not null default '#d09a15' check (color_primary ~ '^#[0-9a-f]{6}$'),
  color_secondary    text not null default '#fff384' check (color_secondary ~ '^#[0-9a-f]{6}$'),
  constraint default_locale_is_enabled check (english_enabled or default_locale = 'ar')
);

-- Small labels of the interface (buttons, popups, form messages). Only values that
-- differ from the built-in text are stored: { "articles.read": "…" }.
create table if not exists public.interface_texts (
  id        uuid primary key default gen_random_uuid(),
  singleton boolean not null default true unique check (singleton),
  texts_ar  jsonb not null default '{}'::jsonb check (jsonb_typeof(texts_ar) = 'object'),
  texts_en  jsonb not null default '{}'::jsonb check (jsonb_typeof(texts_en) = 'object')
);

-- ---------- Columns shared by every publishable table ----------
do $$
declare
  t text;
begin
  foreach t in array array[
    'pages', 'doctor_profile', 'specialties', 'services', 'video_categories', 'videos',
    'article_categories', 'articles', 'testimonials', 'faqs', 'navigation_items',
    'footer_settings', 'site_settings', 'interface_texts'
  ]
  loop
    execute format($f$
      alter table public.%1$I
        add column if not exists sort_order        integer not null default 0,
        add column if not exists is_demo           boolean not null default false,
        add column if not exists seed_key          text,
        add column if not exists status            text not null default 'draft',
        add column if not exists version           integer not null default 1,
        add column if not exists published_version integer,
        add column if not exists published_at      timestamptz,
        add column if not exists created_at        timestamptz not null default now(),
        add column if not exists updated_at        timestamptz not null default now(),
        add column if not exists created_by        uuid references auth.users (id) on delete set null,
        add column if not exists updated_by        uuid references auth.users (id) on delete set null
    $f$, t);
    if not exists (select 1 from pg_constraint where conname = t || '_status_check') then
      execute format('alter table public.%1$I add constraint %2$I check (status in (''draft'', ''published''))', t, t || '_status_check');
    end if;
    execute format('create unique index if not exists %I on public.%I (seed_key)', t || '_seed_key', t);
    execute format('create index if not exists %I on public.%I (sort_order, created_at)', t || '_order_idx', t);
  end loop;
end
$$;

-- ---------- Published copies: the only content visitors can read ----------
create table if not exists public.published_content (
  entity_type  text not null,
  entity_id    uuid not null,
  sort_order   integer not null default 0,
  data         jsonb not null,
  -- Long article text, fetched only by the article page.
  body         jsonb,
  published_at timestamptz not null default now(),
  primary key (entity_type, entity_id)
);
create index if not exists published_content_order_idx on public.published_content (entity_type, sort_order);

-- ---------- History ----------
create table if not exists public.content_revisions (
  id          uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id   uuid not null,
  action      text not null check (action in ('create', 'update', 'reorder', 'publish', 'unpublish', 'delete', 'restore')),
  label       text not null default '',
  version     integer,
  snapshot    jsonb,
  actor_id    uuid references auth.users (id) on delete set null,
  actor_name  text not null default '',
  created_at  timestamptz not null default now()
);
create index if not exists content_revisions_entity_idx on public.content_revisions (entity_type, entity_id, created_at desc);
create index if not exists content_revisions_recent_idx on public.content_revisions (created_at desc);

-- Items the seed script has already imported. An item deleted by an administrator
-- stays listed here, so running the seed again never brings it back.
create table if not exists public.seed_log (
  seed_key  text primary key,
  seeded_at timestamptz not null default now()
);
