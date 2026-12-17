-- PMSE · Esquema de base de datos
-- Cada tabla es un cajón de la bodega: el sitio público solo lee lo publicado
-- y el panel de administración acomoda todo lo demás.

-- ---------------------------------------------------------------------------
-- Usuarios del panel y sus roles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role text not null default 'viewer'
    check (role in ('admin', 'editor', 'sales', 'viewer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Rol del usuario que hace la consulta. security definer para poder leer
-- profiles aunque RLS esté activo, sin abrir la tabla a todos.
create or replace function public.current_app_role()
returns text
language sql stable security definer set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- admin y editor: contenido y productos.
create or replace function public.is_staff()
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce(public.current_app_role() in ('admin', 'editor'), false);
$$;

-- admin y ventas: cotizaciones.
create or replace function public.can_manage_quotes()
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce(public.current_app_role() in ('admin', 'sales'), false);
$$;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce(public.current_app_role() = 'admin', false);
$$;

-- Crea el perfil (rol viewer) cuando alguien se registra en Supabase Auth.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- updated_at automático.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Configuración global (una sola fila)
-- ---------------------------------------------------------------------------
create table public.site_settings (
  id boolean primary key default true check (id),
  company text not null,
  phone_office text not null,
  phone_mobile text,
  email text not null,
  street text not null,
  city text not null,
  region text not null,
  postal_code text not null,
  -- {"es": "...", "en": "..."}; null mientras no se confirme.
  hours jsonb,
  socials jsonb not null default '{}',
  -- Correos que reciben el aviso de nueva cotización.
  notify_emails text[] not null default '{}',
  seo_title_es text,
  seo_title_en text,
  seo_description_es text,
  seo_description_en text,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Catálogo
-- ---------------------------------------------------------------------------
create table public.categories (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  name_es text not null,
  name_en text,
  tag_es text,
  tag_en text,
  description_es text,
  description_en text,
  image_path text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id text not null references public.categories (id) on update cascade,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  sku text not null unique,
  brand text,
  name_es text not null,
  name_en text,
  summary_es text,
  summary_en text,
  specs_es text[] not null default '{}',
  specs_en text[] not null default '{}',
  apps_es text[] not null default '{}',
  apps_en text[] not null default '{}',
  incl_es text[] not null default '{}',
  incl_en text[] not null default '{}',
  -- Datos clave de la tarjeta: {"pressure": {"es": "...", "en": "..."}, "flow": ..., "capacity": ..., "format": ...}
  kpis jsonb not null default '{}',
  condition text not null default 'new'
    check (condition in ('new', 'used', 'refurbished')),
  availability text not null default 'available'
    check (availability in ('available', 'on_order', 'sold')),
  price_public numeric(12, 2) check (price_public is null or price_public >= 0),
  show_price boolean not null default false,
  datasheet_path text,
  featured boolean not null default false,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  sort_order int not null default 0,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_category_idx on public.products (category_id);
create index products_public_idx on public.products (status, sort_order) where deleted_at is null;

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  path text not null,
  alt_es text,
  alt_en text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index product_images_product_idx on public.product_images (product_id, sort_order);

-- ---------------------------------------------------------------------------
-- Contenido de la página
-- ---------------------------------------------------------------------------
create table public.hero_slides (
  id uuid primary key default gen_random_uuid(),
  key text unique,
  title_es text not null,
  title_en text,
  desc_es text,
  desc_en text,
  image_desktop text,
  image_mobile text,
  alt_es text,
  alt_en text,
  cta_label_es text,
  cta_label_en text,
  cta_href text,
  starts_at timestamptz,
  ends_at timestamptz,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  icon text,
  title_es text not null,
  title_en text,
  desc_es text,
  desc_en text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Cada sección de la página es una pieza: nombre (key), contenido, si se ve y en qué orden.
create table public.page_sections (
  key text primary key check (key ~ '^[a-z0-9_-]+$'),
  content jsonb not null default '{}',
  is_visible boolean not null default true,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Cotizaciones
-- ---------------------------------------------------------------------------
create sequence public.quote_folio_seq;

create table public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  folio text not null unique
    default 'PMSE-' || to_char(now() at time zone 'America/Los_Angeles', 'YYYY') || '-'
            || lpad(nextval('public.quote_folio_seq')::text, 4, '0'),
  name text not null check (char_length(name) between 2 and 120),
  company text not null check (char_length(company) between 2 and 160),
  client_type text not null
    check (client_type in ('municipality', 'contractor', 'plumber', 'homeowner')),
  email text not null check (char_length(email) <= 200),
  phone text not null check (char_length(phone) <= 30),
  notes text check (char_length(notes) <= 2000),
  locale text not null default 'es' check (locale in ('es', 'en')),
  status text not null default 'new'
    check (status in ('new', 'reviewing', 'quoted', 'won', 'lost')),
  internal_notes text,
  assigned_to uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index quote_requests_status_idx on public.quote_requests (status, created_at desc);

create table public.quote_items (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quote_requests (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  -- Copia del nombre y SKU al momento de cotizar, por si el producto cambia o se borra.
  product_name text not null,
  sku text,
  qty int not null check (qty between 1 and 99)
);

create index quote_items_quote_idx on public.quote_items (quote_id);

-- ---------------------------------------------------------------------------
-- Biblioteca de medios e historial
-- ---------------------------------------------------------------------------
create table public.media (
  id uuid primary key default gen_random_uuid(),
  bucket text not null default 'catalogo',
  path text not null,
  mime_type text not null check (mime_type in ('image/webp', 'image/avif', 'image/jpeg', 'image/png', 'application/pdf')),
  size_bytes int not null check (size_bytes > 0 and size_bytes <= 10485760),
  alt_es text,
  alt_en text,
  uploaded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (bucket, path)
);

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor uuid,
  action text not null check (action in ('insert', 'update', 'delete')),
  table_name text not null,
  row_id text,
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz not null default now()
);

create index audit_log_table_idx on public.audit_log (table_name, created_at desc);

-- Registra quién cambió qué y cuándo.
create or replace function public.log_change()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  rid text;
begin
  rid := coalesce(
    to_jsonb(coalesce(new, old)) ->> 'id',
    to_jsonb(coalesce(new, old)) ->> 'key'
  );
  insert into public.audit_log (actor, action, table_name, row_id, old_data, new_data)
  values (
    auth.uid(),
    lower(tg_op),
    tg_table_name,
    rid,
    case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end,
    case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end
  );
  return coalesce(new, old);
end;
$$;

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'site_settings', 'categories', 'products', 'hero_slides',
    'services', 'page_sections', 'quote_requests'
  ] loop
    execute format(
      'create trigger set_updated_at before update on public.%I
         for each row execute function public.set_updated_at()', t);
  end loop;

  foreach t in array array[
    'profiles', 'site_settings', 'categories', 'products', 'product_images',
    'hero_slides', 'services', 'page_sections', 'quote_requests', 'media'
  ] loop
    execute format(
      'create trigger audit after insert or update or delete on public.%I
         for each row execute function public.log_change()', t);
  end loop;
end;
$$;
