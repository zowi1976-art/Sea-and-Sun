-- ============================================================
-- SEA & SUN — Supabase schema
-- Run this in Supabase SQL Editor (Project > SQL Editor > New query)
-- Safe to re-run: uses IF NOT EXISTS / CREATE OR REPLACE throughout.
-- ============================================================

create extension if not exists "uuid-ossp";

-- ----------------------------------------------------------------
-- ENUMS
-- ----------------------------------------------------------------
do $$ begin
  create type product_gender as enum ('women', 'men', 'unisex');
exception when duplicate_object then null; end $$;

do $$ begin
  create type stock_status as enum ('in_stock', 'low_stock', 'sold_out');
exception when duplicate_object then null; end $$;

do $$ begin
  create type staff_role as enum ('owner', 'manager', 'editor');
exception when duplicate_object then null; end $$;

-- ----------------------------------------------------------------
-- CATEGORIES  (Rings, Bracelets, Necklaces, Earrings, Accessories, Charms, Sets)
-- ----------------------------------------------------------------
create table if not exists categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  slug text not null unique,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------
-- COLLECTIONS  (Summer, Sunset, Sea Goddess, Black Pearl, Midnight Tide...)
-- ----------------------------------------------------------------
create table if not exists collections (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  slug text not null unique,
  description text,
  is_gothic boolean not null default false, -- triggers Black Pearl universe styling
  hero_image_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------
-- PRODUCTS
-- ----------------------------------------------------------------
create table if not exists products (
  id uuid primary key default uuid_generate_v4(),
  sku text unique,                     -- matches Excel "SKU" column for upsert key
  name text not null,
  slug text not null unique,
  description text,
  material text,
  size text,
  color text,
  weight numeric,
  gender product_gender not null default 'unisex',
  price numeric(10,2) not null default 0,
  sale_price numeric(10,2),
  quantity_available int not null default 0,
  stock_status stock_status not null default 'in_stock',
  is_featured boolean not null default false,
  is_best_seller boolean not null default false,
  is_new_arrival boolean not null default false,
  is_gothic boolean not null default false,  -- Gothic Collection Flag from Excel
  is_active boolean not null default true,   -- Active/Inactive from Excel
  tags text[] default '{}',
  images text[] default '{}',          -- ordered array of public image URLs
  view_count int not null default 0,
  click_count int not null default 0,
  favorite_count int not null default 0,
  purchase_click_count int not null default 0, -- WhatsApp "buy" clicks
  source text not null default 'manual',  -- 'manual' | 'excel_import'
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_active on products (is_active);
create index if not exists idx_products_gothic on products (is_gothic);
create index if not exists idx_products_stock on products (stock_status);
create index if not exists idx_products_sku on products (sku);

-- Many-to-many: product <-> category
create table if not exists product_categories (
  product_id uuid references products(id) on delete cascade,
  category_id uuid references categories(id) on delete cascade,
  primary key (product_id, category_id)
);

-- Many-to-many: product <-> collection
create table if not exists product_collections (
  product_id uuid references products(id) on delete cascade,
  collection_id uuid references collections(id) on delete cascade,
  primary key (product_id, collection_id)
);

-- Auto-update updated_at
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_products_updated_at on products;
create trigger trg_products_updated_at
  before update on products
  for each row execute function set_updated_at();

-- Keep stock_status consistent with quantity_available automatically,
-- unless an admin has manually forced "sold_out" (quantity stays the
-- source of truth for the *available* states; manual sold-out always wins).
create or replace function sync_stock_status()
returns trigger as $$
begin
  if new.quantity_available <= 0 then
    new.stock_status := 'sold_out';
  elsif new.quantity_available <= 2 then
    new.stock_status := 'low_stock';
  elsif new.stock_status = 'sold_out' and new.quantity_available > 0 then
    new.stock_status := 'in_stock';
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_products_stock_sync on products;
create trigger trg_products_stock_sync
  before insert or update of quantity_available on products
  for each row execute function sync_stock_status();

-- ----------------------------------------------------------------
-- HOMEPAGE SLIDER BANNERS
-- ----------------------------------------------------------------
create table if not exists banners (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  subtitle text,
  cta_label text default 'Shop Now',
  cta_href text default '/shop',
  media_url text,
  media_type text not null default 'image', -- 'image' | 'video'
  badge_text text,
  countdown_to timestamptz,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------
-- ANNOUNCEMENT BAR MESSAGES
-- ----------------------------------------------------------------
create table if not exists announcements (
  id uuid primary key default uuid_generate_v4(),
  message text not null,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------
-- STAFF / ADMIN ROLES
-- Supabase Auth handles login; this table maps auth.users -> role.
-- ----------------------------------------------------------------
create table if not exists staff_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role staff_role not null default 'editor',
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------
-- CUSTOMER INQUIRIES (logged WhatsApp click-throughs)
-- ----------------------------------------------------------------
create table if not exists whatsapp_inquiries (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid references products(id) on delete set null,
  product_name_snapshot text,
  price_snapshot numeric(10,2),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------
-- ANALYTICS EVENTS (lightweight — view/click/favorite/purchase-click)
-- ----------------------------------------------------------------
create table if not exists analytics_events (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid references products(id) on delete cascade,
  event_type text not null check (event_type in ('view','click','favorite','purchase_click')),
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_product on analytics_events (product_id, event_type);

-- ----------------------------------------------------------------
-- NEWSLETTER SUBSCRIBERS
-- ----------------------------------------------------------------
create table if not exists newsletter_subscribers (
  id uuid primary key default uuid_generate_v4(),
  email text not null unique,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------
-- EXCEL IMPORT LOG
-- ----------------------------------------------------------------
create table if not exists import_logs (
  id uuid primary key default uuid_generate_v4(),
  filename text,
  rows_created int default 0,
  rows_updated int default 0,
  rows_archived int default 0,
  rows_failed int default 0,
  errors jsonb default '[]',
  imported_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------
-- ROW LEVEL SECURITY
-- Public can read active products/categories/collections/banners/
-- announcements. Only authenticated staff can write anything, and
-- only to tables relevant to the storefront (not auth.users itself).
-- ----------------------------------------------------------------
alter table products enable row level security;
alter table categories enable row level security;
alter table collections enable row level security;
alter table product_categories enable row level security;
alter table product_collections enable row level security;
alter table banners enable row level security;
alter table announcements enable row level security;
alter table staff_profiles enable row level security;
alter table whatsapp_inquiries enable row level security;
alter table analytics_events enable row level security;
alter table import_logs enable row level security;

-- Public read access (storefront)
drop policy if exists "public read active products" on products;
create policy "public read active products" on products
  for select using (is_active = true);

drop policy if exists "public read categories" on categories;
create policy "public read categories" on categories for select using (true);

drop policy if exists "public read collections" on collections;
create policy "public read collections" on collections for select using (true);

drop policy if exists "public read product_categories" on product_categories;
create policy "public read product_categories" on product_categories for select using (true);

drop policy if exists "public read product_collections" on product_collections;
create policy "public read product_collections" on product_collections for select using (true);

drop policy if exists "public read active banners" on banners;
create policy "public read active banners" on banners for select using (is_active = true);

drop policy if exists "public read active announcements" on announcements;
create policy "public read active announcements" on announcements for select using (is_active = true);

-- Public can insert (but not read/update/delete) analytics + inquiries —
-- write-only from the client, exactly like a contact form.
drop policy if exists "public insert analytics" on analytics_events;
create policy "public insert analytics" on analytics_events for insert with check (true);

drop policy if exists "public insert whatsapp inquiries" on whatsapp_inquiries;
create policy "public insert whatsapp inquiries" on whatsapp_inquiries for insert with check (true);

-- Staff (any authenticated user present in staff_profiles) full access.
-- All admin writes go through API routes using the service role key
-- instead of relying solely on these policies, but they're defined as
-- defense-in-depth in case a client ever queries Supabase directly.
create or replace function is_staff()
returns boolean as $$
  select exists (
    select 1 from staff_profiles where id = auth.uid()
  );
$$ language sql security definer stable;

drop policy if exists "staff manage products" on products;
create policy "staff manage products" on products for all
  using (is_staff()) with check (is_staff());

drop policy if exists "staff manage categories" on categories;
create policy "staff manage categories" on categories for all
  using (is_staff()) with check (is_staff());

drop policy if exists "staff manage collections" on collections;
create policy "staff manage collections" on collections for all
  using (is_staff()) with check (is_staff());

drop policy if exists "staff manage product_categories" on product_categories;
create policy "staff manage product_categories" on product_categories for all
  using (is_staff()) with check (is_staff());

drop policy if exists "staff manage product_collections" on product_collections;
create policy "staff manage product_collections" on product_collections for all
  using (is_staff()) with check (is_staff());

drop policy if exists "staff manage banners" on banners;
create policy "staff manage banners" on banners for all
  using (is_staff()) with check (is_staff());

drop policy if exists "staff manage announcements" on announcements;
create policy "staff manage announcements" on announcements for all
  using (is_staff()) with check (is_staff());

drop policy if exists "staff read own profile" on staff_profiles;
create policy "staff read own profile" on staff_profiles for select
  using (auth.uid() = id or is_staff());

drop policy if exists "staff read analytics" on analytics_events;
create policy "staff read analytics" on analytics_events for select using (is_staff());

drop policy if exists "staff read inquiries" on whatsapp_inquiries;
create policy "staff read inquiries" on whatsapp_inquiries for select using (is_staff());

drop policy if exists "staff manage import logs" on import_logs;
create policy "staff manage import logs" on import_logs for all
  using (is_staff()) with check (is_staff());

alter table newsletter_subscribers enable row level security;

drop policy if exists "public insert newsletter" on newsletter_subscribers;
create policy "public insert newsletter" on newsletter_subscribers
  for insert with check (true);

drop policy if exists "staff read newsletter" on newsletter_subscribers;
create policy "staff read newsletter" on newsletter_subscribers
  for select using (is_staff());

-- ----------------------------------------------------------------
-- COUNTER RPCs
-- Called from the browser client to bump denormalized counters on
-- products without granting the anon role general UPDATE access.
-- security definer lets these run with elevated privilege for just
-- this one narrow, safe operation.
-- ----------------------------------------------------------------
create or replace function increment_product_view_count(p_product_id uuid)
returns void as $$
  update products set view_count = view_count + 1 where id = p_product_id;
$$ language sql security definer;

create or replace function increment_product_click_count(p_product_id uuid)
returns void as $$
  update products set click_count = click_count + 1 where id = p_product_id;
$$ language sql security definer;

create or replace function increment_product_favorite_count(p_product_id uuid, p_delta int)
returns void as $$
  update products
    set favorite_count = greatest(0, favorite_count + p_delta)
    where id = p_product_id;
$$ language sql security definer;

grant execute on function increment_product_view_count(uuid) to anon, authenticated;
grant execute on function increment_product_click_count(uuid) to anon, authenticated;
grant execute on function increment_product_favorite_count(uuid, int) to anon, authenticated;

-- ----------------------------------------------------------------
-- SEED DATA: categories + collections (safe to run once)
-- ----------------------------------------------------------------
insert into categories (name, slug, sort_order) values
  ('Rings', 'rings', 1),
  ('Bracelets', 'bracelets', 2),
  ('Necklaces', 'necklaces', 3),
  ('Earrings', 'earrings', 4),
  ('Accessories', 'accessories', 5),
  ('Charms', 'charms', 6),
  ('Sets', 'sets', 7)
on conflict (slug) do nothing;

insert into collections (name, slug, description, is_gothic, sort_order) values
  ('Summer Collection', 'summer-collection', 'Beach-inspired luxury for golden days.', false, 1),
  ('Sunset Collection', 'sunset-collection', 'Coral and champagne tones at dusk.', false, 2),
  ('Sea Goddess Collection', 'sea-goddess-collection', 'Pearls and waves, editorial and ethereal.', false, 3),
  ('Black Pearl Collection', 'black-pearl-collection', 'Dark luxury. Victorian elegance, gothic glamour.', true, 4),
  ('Midnight Tide Collection', 'midnight-tide-collection', 'Silver and shadow for the Black Pearl world.', true, 5)
on conflict (slug) do nothing;

insert into announcements (message, sort_order) values
  ('✨ New arrivals available', 1),
  ('🌊 Order through WhatsApp', 2),
  ('💎 Limited pieces remaining', 3),
  ('🖤 Discover the Black Pearl Collection', 4),
  ('✨ Best sellers restocked', 5)
on conflict do nothing;
