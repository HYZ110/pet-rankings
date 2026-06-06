create extension if not exists pgcrypto;

create type public.pet_status as enum ('active', 'featured', 'hidden');
create type public.report_status as enum ('open', 'reviewed', 'dismissed');
create type public.tip_status as enum ('completed', 'refunded');

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  nickname text not null,
  avatar_url text,
  city text,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.pets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  name text not null,
  species text not null,
  breed text not null,
  city text not null,
  age text not null,
  headline text not null,
  story text not null,
  image_url text not null,
  tags text[] not null default '{}',
  status public.pet_status not null default 'active',
  views integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.likes (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (pet_id, user_id)
);

create table if not exists public.tips (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  amount numeric(10,2) not null check (amount > 0),
  message text,
  status public.tip_status not null default 'completed',
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  reason text not null,
  status public.report_status not null default 'open',
  created_at timestamptz not null default now()
);

create index if not exists pets_status_created_idx on public.pets(status, created_at desc);
create index if not exists likes_pet_idx on public.likes(pet_id);
create index if not exists tips_pet_status_idx on public.tips(pet_id, status);
create index if not exists reports_status_idx on public.reports(status, created_at desc);

alter table public.profiles enable row level security;
alter table public.admin_roles enable row level security;
alter table public.pets enable row level security;
alter table public.likes enable row level security;
alter table public.tips enable row level security;
alter table public.reports enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
security invoker
stable
as $$
  select exists (
    select 1
    from public.admin_roles
    where user_id = (select auth.uid())
  );
$$;

create policy "Profiles are readable by everyone"
on public.profiles for select
to anon, authenticated
using (true);

create policy "Users create their own profile"
on public.profiles for insert
to authenticated
with check ((select auth.uid()) = id);

create policy "Users update their own profile"
on public.profiles for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "Admin roles readable by signed in users"
on public.admin_roles for select
to authenticated
using (true);

create policy "Visible pets are public"
on public.pets for select
to anon, authenticated
using (status in ('active', 'featured') or public.is_admin());

create policy "Signed in users can submit pets"
on public.pets for insert
to authenticated
with check ((select auth.uid()) = owner_id);

create policy "Owners update their visible pets"
on public.pets for update
to authenticated
using ((select auth.uid()) = owner_id or public.is_admin())
with check ((select auth.uid()) = owner_id or public.is_admin());

create policy "Likes are public"
on public.likes for select
to anon, authenticated
using (true);

create policy "Signed in users like once"
on public.likes for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users remove their own likes"
on public.likes for delete
to authenticated
using ((select auth.uid()) = user_id);

create policy "Completed tips are public"
on public.tips for select
to anon, authenticated
using (status = 'completed' or public.is_admin());

create policy "Signed in users create tips"
on public.tips for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Reports visible to reporter or admin"
on public.reports for select
to authenticated
using ((select auth.uid()) = user_id or public.is_admin());

create policy "Signed in users create reports"
on public.reports for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Admins update reports"
on public.reports for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

insert into storage.buckets (id, name, public)
values ('pet-images', 'pet-images', true)
on conflict (id) do nothing;

create policy "Pet images are public"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'pet-images');

create policy "Signed in users upload pet images"
on storage.objects for insert
to authenticated
with check (bucket_id = 'pet-images');
