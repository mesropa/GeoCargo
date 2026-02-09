-- GeoCargo marketplace schema + RLS
create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  phone text,
  city text,
  verified boolean not null default false,
  is_premium boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.loads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  from_city text not null,
  to_city text not null,
  pickup_date date not null,
  weight text,
  price text,
  phone text not null,
  comment text,
  trailer_type text,
  telegram_username text,
  whatsapp_phone text,
  boosted_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.drivers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  base_city text not null,
  availability_date date not null,
  capacity_tons text,
  phone text not null,
  comment text,
  trailer_type text,
  telegram_username text,
  whatsapp_phone text,
  boosted_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  driver_id uuid not null references public.drivers(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (reviewer_id, driver_id)
);

create table if not exists public.boosts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_type text not null check (listing_type in ('load', 'driver')),
  listing_id uuid not null,
  duration_hours int not null check (duration_hours in (24, 72, 168)),
  status text not null default 'active',
  starts_at timestamptz not null default now(),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan text not null default 'premium',
  status text not null default 'active',
  started_at timestamptz not null default now(),
  expires_at timestamptz,
  canceled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_loads_from_city on public.loads (from_city);
create index if not exists idx_loads_to_city on public.loads (to_city);
create index if not exists idx_loads_pickup_date on public.loads (pickup_date);
create index if not exists idx_loads_trailer_type on public.loads (trailer_type);
create index if not exists idx_loads_created_at on public.loads (created_at desc);
create index if not exists idx_drivers_base_city on public.drivers (base_city);
create index if not exists idx_drivers_availability_date on public.drivers (availability_date);
create index if not exists idx_drivers_trailer_type on public.drivers (trailer_type);
create index if not exists idx_drivers_created_at on public.drivers (created_at desc);
create index if not exists idx_boosts_listing on public.boosts (listing_type, listing_id, expires_at);
create index if not exists idx_subscriptions_user_status on public.subscriptions (user_id, status);

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists set_loads_updated_at on public.loads;
create trigger set_loads_updated_at before update on public.loads for each row execute function public.set_updated_at();
drop trigger if exists set_drivers_updated_at on public.drivers;
create trigger set_drivers_updated_at before update on public.drivers for each row execute function public.set_updated_at();
drop trigger if exists set_reviews_updated_at on public.reviews;
create trigger set_reviews_updated_at before update on public.reviews for each row execute function public.set_updated_at();
drop trigger if exists set_subscriptions_updated_at on public.subscriptions;
create trigger set_subscriptions_updated_at before update on public.subscriptions for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.loads enable row level security;
alter table public.drivers enable row level security;
alter table public.reviews enable row level security;
alter table public.boosts enable row level security;
alter table public.subscriptions enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
for select to authenticated
using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
for update to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "loads_public_read" on public.loads;
create policy "loads_public_read" on public.loads
for select to anon, authenticated
using (true);

drop policy if exists "loads_create_auth" on public.loads;
create policy "loads_create_auth" on public.loads
for insert to authenticated
with check (auth.uid() = user_id);

drop policy if exists "loads_owner_update" on public.loads;
create policy "loads_owner_update" on public.loads
for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "loads_owner_delete" on public.loads;
create policy "loads_owner_delete" on public.loads
for delete to authenticated
using (auth.uid() = user_id);

drop policy if exists "drivers_public_read" on public.drivers;
create policy "drivers_public_read" on public.drivers
for select to anon, authenticated
using (true);

drop policy if exists "drivers_create_auth" on public.drivers;
create policy "drivers_create_auth" on public.drivers
for insert to authenticated
with check (auth.uid() = user_id);

drop policy if exists "drivers_owner_update" on public.drivers;
create policy "drivers_owner_update" on public.drivers
for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "drivers_owner_delete" on public.drivers;
create policy "drivers_owner_delete" on public.drivers
for delete to authenticated
using (auth.uid() = user_id);

drop policy if exists "reviews_public_read" on public.reviews;
create policy "reviews_public_read" on public.reviews
for select to anon, authenticated
using (true);

drop policy if exists "reviews_create_auth" on public.reviews;
create policy "reviews_create_auth" on public.reviews
for insert to authenticated
with check (auth.uid() = reviewer_id);

drop policy if exists "reviews_owner_update" on public.reviews;
create policy "reviews_owner_update" on public.reviews
for update to authenticated
using (auth.uid() = reviewer_id)
with check (auth.uid() = reviewer_id);

drop policy if exists "reviews_owner_delete" on public.reviews;
create policy "reviews_owner_delete" on public.reviews
for delete to authenticated
using (auth.uid() = reviewer_id);

drop policy if exists "boosts_owner_read" on public.boosts;
create policy "boosts_owner_read" on public.boosts
for select to authenticated
using (auth.uid() = user_id);

drop policy if exists "boosts_owner_create" on public.boosts;
create policy "boosts_owner_create" on public.boosts
for insert to authenticated
with check (auth.uid() = user_id);

drop policy if exists "subscriptions_owner_read" on public.subscriptions;
create policy "subscriptions_owner_read" on public.subscriptions
for select to authenticated
using (auth.uid() = user_id);

drop policy if exists "subscriptions_owner_create" on public.subscriptions;
create policy "subscriptions_owner_create" on public.subscriptions
for insert to authenticated
with check (auth.uid() = user_id);

drop policy if exists "subscriptions_owner_update" on public.subscriptions;
create policy "subscriptions_owner_update" on public.subscriptions
for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create or replace view public.public_profiles as
select id, name, phone, city, verified, is_premium
from public.profiles;

grant select on public.public_profiles to anon, authenticated;
