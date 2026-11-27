-- Παιδικοί Σταθμοί Κύπρου — schema + RLS

create extension if not exists "pgcrypto";

create type public.city as enum (
  'nicosia',
  'limassol',
  'larnaca',
  'paphos',
  'paralimni',
  'ayia_napa'
);

create type public.food_source as enum ('cooked_on_site', 'catering');

create type public.week_day as enum (
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday'
);

create table public.centres (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users (id) on delete cascade,
  name text not null,
  city public.city not null,
  age_group_el text not null,
  age_group_en text not null,
  hours text not null,
  price_monthly numeric(10, 2) not null check (price_monthly >= 0),
  free_spots integer not null default 0 check (free_spots >= 0),
  phone text not null default '',
  email text not null,
  food_source public.food_source not null default 'cooked_on_site',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.menus_daily (
  id uuid primary key default gen_random_uuid(),
  centre_id uuid not null unique references public.centres (id) on delete cascade,
  breakfast text not null default '',
  snack_morning text not null default '',
  lunch text not null default '',
  snack_afternoon text not null default '',
  drinks text not null default '',
  updated_at timestamptz not null default now()
);

create table public.menus_weekly (
  id uuid primary key default gen_random_uuid(),
  centre_id uuid not null references public.centres (id) on delete cascade,
  day public.week_day not null,
  lunch text not null default '',
  snack_afternoon text not null default '',
  updated_at timestamptz not null default now(),
  unique (centre_id, day)
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  centre_id uuid not null unique references public.centres (id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text,
  status text not null default 'none',
  plan_interval text check (plan_interval in ('month', 'year')),
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Ephemeral contact logs (delete after 30 days)
create table public.contact_logs (
  id uuid primary key default gen_random_uuid(),
  centre_id text,
  parent_name text not null,
  phone text not null,
  message_preview text not null default '',
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index contact_logs_expires_at_idx on public.contact_logs (expires_at);

-- Public read helper: active or trialing subscription
create or replace function public.centre_is_public(target_centre_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.subscriptions s
    where s.centre_id = target_centre_id
      and s.status in ('active', 'trialing')
  );
$$;

alter table public.centres enable row level security;
alter table public.menus_daily enable row level security;
alter table public.menus_weekly enable row level security;
alter table public.subscriptions enable row level security;
alter table public.contact_logs enable row level security;

-- Centres: public can read subscribed centres; owners manage own row
create policy "Public read active centres"
  on public.centres for select
  using (
    public.centre_is_public(id)
    or auth.uid() = owner_id
  );

create policy "Owners insert own centre"
  on public.centres for insert
  with check (auth.uid() = owner_id);

create policy "Owners update own centre"
  on public.centres for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Owners delete own centre"
  on public.centres for delete
  using (auth.uid() = owner_id);

-- Menus: readable with centre; writable by owner
create policy "Public read menus of active centres"
  on public.menus_daily for select
  using (
    public.centre_is_public(centre_id)
    or exists (
      select 1 from public.centres c
      where c.id = centre_id and c.owner_id = auth.uid()
    )
  );

create policy "Owners upsert daily menu"
  on public.menus_daily for all
  using (
    exists (
      select 1 from public.centres c
      where c.id = centre_id and c.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.centres c
      where c.id = centre_id and c.owner_id = auth.uid()
    )
  );

create policy "Public read weekly menus of active centres"
  on public.menus_weekly for select
  using (
    public.centre_is_public(centre_id)
    or exists (
      select 1 from public.centres c
      where c.id = centre_id and c.owner_id = auth.uid()
    )
  );

create policy "Owners upsert weekly menu"
  on public.menus_weekly for all
  using (
    exists (
      select 1 from public.centres c
      where c.id = centre_id and c.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.centres c
      where c.id = centre_id and c.owner_id = auth.uid()
    )
  );

-- Subscriptions: owner read; writes via service role / webhooks
create policy "Owners read own subscription"
  on public.subscriptions for select
  using (
    exists (
      select 1 from public.centres c
      where c.id = centre_id and c.owner_id = auth.uid()
    )
  );

create policy "Owners upsert own subscription row"
  on public.subscriptions for insert
  with check (
    exists (
      select 1 from public.centres c
      where c.id = centre_id and c.owner_id = auth.uid()
    )
  );

create policy "Owners update own subscription row"
  on public.subscriptions for update
  using (
    exists (
      select 1 from public.centres c
      where c.id = centre_id and c.owner_id = auth.uid()
    )
  );

-- Contact logs: no client access (service role only)
create policy "No direct client access to contact logs"
  on public.contact_logs for all
  using (false)
  with check (false);

-- Retention helper (run daily via pg_cron or external job)
create or replace function public.purge_expired_contact_logs()
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.contact_logs where expires_at < now();
$$;

-- Seed empty menus + subscription row when a centre is created
create or replace function public.handle_new_centre()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.menus_daily (centre_id) values (new.id)
  on conflict (centre_id) do nothing;

  insert into public.menus_weekly (centre_id, day)
  values
    (new.id, 'monday'),
    (new.id, 'tuesday'),
    (new.id, 'wednesday'),
    (new.id, 'thursday'),
    (new.id, 'friday')
  on conflict (centre_id, day) do nothing;

  insert into public.subscriptions (centre_id, status)
  values (new.id, 'none')
  on conflict (centre_id) do nothing;

  return new;
end;
$$;

create trigger on_centre_created
  after insert on public.centres
  for each row execute function public.handle_new_centre();
