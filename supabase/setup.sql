-- ═══════════════════════════════════════════════════════════════
--  MARGHERITA — إعداد Supabase للوحة التحكم (شغّله مرة واحدة)
--  Supabase → SQL Editor → New query → الصق هذا الملف كاملاً → Run
--
--  • الزبائن: قراءة القائمة المنشورة وصورها فقط
--  • الكتابة ورفع الصور: لحساب الأدمن فقط (admin@margherita.app)
--    إذا استخدمت بريداً آخر، استبدله في كل الأسطر أدناه وفي src/config/backend.ts
-- ═══════════════════════════════════════════════════════════════

-- 1) محتوى القائمة المنشور (صف واحد)
create table if not exists public.menu_content (
  id         int primary key default 1 check (id = 1),
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.menu_content enable row level security;

drop policy if exists "menu: public read"  on public.menu_content;
drop policy if exists "menu: admin insert" on public.menu_content;
drop policy if exists "menu: admin update" on public.menu_content;

create policy "menu: public read" on public.menu_content
  for select using (true);

create policy "menu: admin insert" on public.menu_content
  for insert to authenticated
  with check ((auth.jwt() ->> 'email') = 'admin@margherita.app');

create policy "menu: admin update" on public.menu_content
  for update to authenticated
  using ((auth.jwt() ->> 'email') = 'admin@margherita.app')
  with check ((auth.jwt() ->> 'email') = 'admin@margherita.app');

-- 2) مخزن صور المنتجات (قراءة عامة)
insert into storage.buckets (id, name, public)
values ('menu-images', 'menu-images', true)
on conflict (id) do update set public = true;

drop policy if exists "images: public read"  on storage.objects;
drop policy if exists "images: admin upload" on storage.objects;
drop policy if exists "images: admin update" on storage.objects;
drop policy if exists "images: admin delete" on storage.objects;

create policy "images: public read" on storage.objects
  for select using (bucket_id = 'menu-images');

create policy "images: admin upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'menu-images' and (auth.jwt() ->> 'email') = 'admin@margherita.app');

create policy "images: admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'menu-images' and (auth.jwt() ->> 'email') = 'admin@margherita.app');

create policy "images: admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'menu-images' and (auth.jwt() ->> 'email') = 'admin@margherita.app');
