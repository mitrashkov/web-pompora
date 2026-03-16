create extension if not exists pgcrypto;

drop table if exists public.credit_usage cascade;
drop table if exists public.profiles cascade;
drop table if exists public.user_keys cascade;
drop table if exists public.api_keys cascade;

create table if not exists public.user_profile (
  id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'starter',
  created_at timestamptz not null default now()
);

create table if not exists public.usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  period text not null,
  requests int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, period)
);

create table if not exists public.credit_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  bucket text not null,
  period text not null,
  used int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, bucket, period)
);

create table if not exists public.user_keys (
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null,
  encrypted_key text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, provider)
);

create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  key_hash text not null,
  key_last4 text not null,
  name text not null default 'Default Key',
  plan text not null default 'starter',
  created_at timestamptz not null default now(),
  last_used timestamptz,
  unique (user_id),
  unique (key_hash)
);

alter table public.user_profile enable row level security;
alter table public.usage enable row level security;
alter table public.credit_usage enable row level security;
alter table public.user_keys enable row level security;
alter table public.api_keys enable row level security;

create policy "user_profile_select_own" on public.user_profile
  for select
  using (auth.uid() = id);

create policy "user_profile_insert_own" on public.user_profile
  for insert
  with check (auth.uid() = id);

create policy "user_profile_update_own" on public.user_profile
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "usage_select_own" on public.usage
  for select
  using (auth.uid() = user_id);

create policy "usage_insert_own" on public.usage
  for insert
  with check (auth.uid() = user_id);

create policy "usage_update_own" on public.usage
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "credit_usage_select_own" on public.credit_usage
  for select
  using (auth.uid() = user_id);

create policy "credit_usage_insert_own" on public.credit_usage
  for insert
  with check (auth.uid() = user_id);

create policy "credit_usage_update_own" on public.credit_usage
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "user_keys_select_own" on public.user_keys
  for select
  using (auth.uid() = user_id);

create policy "user_keys_insert_own" on public.user_keys
  for insert
  with check (auth.uid() = user_id);

create policy "user_keys_update_own" on public.user_keys
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "user_keys_delete_own" on public.user_keys
  for delete
  using (auth.uid() = user_id);

create policy "api_keys_select_own" on public.api_keys
  for select
  using (auth.uid() = user_id);

create policy "api_keys_insert_own" on public.api_keys
  for insert
  with check (auth.uid() = user_id);

create policy "api_keys_update_own" on public.api_keys
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "api_keys_delete_own" on public.api_keys
  for delete
  using (auth.uid() = user_id);

create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.user_profile (id, plan)
  values (new.id, 'starter')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute procedure public.handle_new_user_profile();

create or replace function public.consume_request(p_period text, p_limit int)
returns table(allowed boolean, requests int, period_key text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  uid uuid;
  new_requests int;
begin
  uid := auth.uid();
  if uid is null then
    return query select false, 0, p_period;
    return;
  end if;

  insert into public.usage (user_id, period, requests, updated_at)
  values (uid, p_period, 0, now())
  on conflict (user_id, period) do nothing;

  update public.usage u
    set requests = u.requests + 1,
        updated_at = now()
    where u.user_id = uid
      and u.period = p_period
      and u.requests < p_limit
    returning u.requests into new_requests;

  if found then
    return query select true, new_requests, p_period;
    return;
  end if;

  select u.requests into new_requests
  from public.usage u
  where u.user_id = uid and u.period = p_period;

  return query select false, coalesce(new_requests, 0), p_period;
end;
$$;

revoke all on function public.consume_request(text, int) from public;
grant execute on function public.consume_request(text, int) to authenticated;

create or replace function public.consume_request_for_user(p_user_id uuid, p_period text, p_limit int)
returns table(allowed boolean, requests int, period_key text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  new_requests int;
begin
  if p_user_id is null then
    return query select false, 0, p_period;
    return;
  end if;

  insert into public.usage (user_id, period, requests, updated_at)
  values (p_user_id, p_period, 0, now())
  on conflict (user_id, period) do nothing;

  update public.usage u
    set requests = u.requests + 1,
        updated_at = now()
    where u.user_id = p_user_id
      and u.period = p_period
      and u.requests < p_limit
    returning u.requests into new_requests;

  if found then
    return query select true, new_requests, p_period;
    return;
  end if;

  select u.requests into new_requests
  from public.usage u
  where u.user_id = p_user_id and u.period = p_period;

  return query select false, coalesce(new_requests, 0), p_period;
end;
$$;

revoke all on function public.consume_request_for_user(uuid, text, int) from public;
grant execute on function public.consume_request_for_user(uuid, text, int) to service_role;

create or replace function public.consume_credit_for_user(
  p_user_id uuid,
  p_bucket text,
  p_period text,
  p_limit int,
  p_amount int default 1
)
returns table(allowed boolean, used int, period_key text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  new_used int;
begin
  if p_user_id is null then
    return query select false, 0, p_period;
    return;
  end if;

  insert into public.credit_usage (user_id, bucket, period, used, updated_at)
  values (p_user_id, p_bucket, p_period, 0, now())
  on conflict (user_id, bucket, period) do nothing;

  update public.credit_usage u
    set used = u.used + p_amount,
        updated_at = now()
    where u.user_id = p_user_id
      and u.bucket = p_bucket
      and u.period = p_period
      and (u.used + p_amount) <= p_limit
    returning u.used into new_used;

  if found then
    return query select true, new_used, p_period;
    return;
  end if;

  select u.used into new_used
  from public.credit_usage u
  where u.user_id = p_user_id and u.bucket = p_bucket and u.period = p_period;

  return query select false, coalesce(new_used, 0), p_period;
end;
$$;

revoke all on function public.consume_credit_for_user(uuid, text, text, int, int) from public;
grant execute on function public.consume_credit_for_user(uuid, text, text, int, int) to service_role;

create or replace function public.consume_credit_pair_for_user(
  p_user_id uuid,
  p_bucket_a text,
  p_period_a text,
  p_limit_a int,
  p_bucket_b text,
  p_period_b text,
  p_limit_b int,
  p_amount int default 1
)
returns table(
  allowed boolean,
  used_a int,
  used_b int,
  period_key_a text,
  period_key_b text
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  current_a int;
  current_b int;
begin
  if p_user_id is null then
    return query select false, 0, 0, p_period_a, p_period_b;
    return;
  end if;

  insert into public.credit_usage (user_id, bucket, period, used, updated_at)
  values (p_user_id, p_bucket_a, p_period_a, 0, now())
  on conflict (user_id, bucket, period) do nothing;

  insert into public.credit_usage (user_id, bucket, period, used, updated_at)
  values (p_user_id, p_bucket_b, p_period_b, 0, now())
  on conflict (user_id, bucket, period) do nothing;

  select u.used into current_a
  from public.credit_usage u
  where u.user_id = p_user_id and u.bucket = p_bucket_a and u.period = p_period_a
  for update;

  select u.used into current_b
  from public.credit_usage u
  where u.user_id = p_user_id and u.bucket = p_bucket_b and u.period = p_period_b
  for update;

  if (coalesce(current_a, 0) + p_amount) > p_limit_a or (coalesce(current_b, 0) + p_amount) > p_limit_b then
    return query select false, coalesce(current_a, 0), coalesce(current_b, 0), p_period_a, p_period_b;
    return;
  end if;

  update public.credit_usage u
    set used = u.used + p_amount,
        updated_at = now()
    where u.user_id = p_user_id
      and u.bucket = p_bucket_a
      and u.period = p_period_a;

  update public.credit_usage u
    set used = u.used + p_amount,
        updated_at = now()
    where u.user_id = p_user_id
      and u.bucket = p_bucket_b
      and u.period = p_period_b;

  return query select true, coalesce(current_a, 0) + p_amount, coalesce(current_b, 0) + p_amount, p_period_a, p_period_b;
end;
$$;

revoke all on function public.consume_credit_pair_for_user(uuid, text, text, int, text, text, int, int) from public;
grant execute on function public.consume_credit_pair_for_user(uuid, text, text, int, text, text, int, int) to service_role;
