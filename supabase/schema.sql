-- Run this once in Supabase > SQL Editor.
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null,
  role text not null check (role in ('Driver','Broker')),
  company text,
  trailer text default 'Gooseneck',
  mpg numeric default 15,
  stripe_customer_id text unique,
  sub_status text not null default 'none',
  sub_period_end timestamptz,
  created_at timestamptz default now()
);
create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, name, role)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'name','Member'),60),
          case when new.raw_user_meta_data->>'role' = 'Broker' then 'Broker' else 'Driver' end);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- True only if the caller has the given role AND a paid (or trialing) plan. Used by the policies below.
create function has_plan(r text) returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = r and sub_status in ('active','trialing'))
$$;

create table loads (
  id uuid primary key default gen_random_uuid(),
  from_city text not null, to_city text not null,
  cargo text not null check (char_length(cargo) between 1 and 80),
  lbs int not null check (lbs between 1 and 16500),
  trailer text not null check (trailer in ('Gooseneck','Flatbed','Dovetail')),
  pay int not null check (pay > 0),
  pickup text not null, hot boolean default false,
  poster uuid not null references profiles(id) on delete cascade,
  poster_name text not null,
  created_at timestamptz default now(),
  check (from_city <> to_city)
);
create table requests (
  id uuid primary key default gen_random_uuid(),
  load_id uuid not null references loads(id) on delete cascade,
  driver uuid not null references profiles(id) on delete cascade,
  driver_name text not null, company text, trailer text,
  created_at timestamptz default now(),
  unique (load_id, driver)
);

alter table profiles enable row level security;
alter table loads enable row level security;
alter table requests enable row level security;

create policy "own profile read" on profiles for select using (id = auth.uid());
create policy "own profile update" on profiles for update using (id = auth.uid());
-- Users may edit only these columns. Role and subscription fields can only be changed by the server.
revoke update on profiles from anon, authenticated;
grant update (name, company, trailer, mpg) on profiles to authenticated;

create policy "anyone can browse loads" on loads for select using (true);
create policy "paid brokers post" on loads for insert with check (poster = auth.uid() and has_plan('Broker'));
create policy "posters delete own" on loads for delete using (poster = auth.uid());

create policy "driver or poster reads" on requests for select
  using (driver = auth.uid() or exists (select 1 from loads l where l.id = load_id and l.poster = auth.uid()));
create policy "paid drivers request" on requests for insert with check (driver = auth.uid() and has_plan('Driver'));
create policy "driver withdraws" on requests for delete using (driver = auth.uid());

alter publication supabase_realtime add table loads, requests;
