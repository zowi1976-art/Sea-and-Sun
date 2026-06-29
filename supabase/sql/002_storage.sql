-- ============================================================
-- SEA & SUN — Storage bucket setup
-- Run this AFTER 001_schema.sql, in the Supabase SQL Editor.
-- Creates a public bucket for product/banner images and lets
-- staff upload to it while keeping public read access.
-- ============================================================

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "public read product images" on storage.objects;
create policy "public read product images" on storage.objects
  for select using (bucket_id = 'product-images');

drop policy if exists "staff upload product images" on storage.objects;
create policy "staff upload product images" on storage.objects
  for insert with check (
    bucket_id = 'product-images'
    and exists (select 1 from staff_profiles where id = auth.uid())
  );

drop policy if exists "staff delete product images" on storage.objects;
create policy "staff delete product images" on storage.objects
  for delete using (
    bucket_id = 'product-images'
    and exists (select 1 from staff_profiles where id = auth.uid())
  );
