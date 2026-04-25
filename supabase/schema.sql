-- WellTrack — Postgres schema for Supabase.
-- Run this in the Supabase SQL editor to provision the project.

create extension if not exists "pgcrypto";

-- Users (we manage our own auth via JWT + httpOnly cookies, separate from Supabase auth).
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- Daily wellness entries. (user_id, date) is unique so a "save today" upsert keeps one row/day.
create table if not exists public.entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  date date not null,
  mood smallint not null check (mood between 1 and 10),
  sleep_hours numeric(4,2) not null check (sleep_hours between 0 and 24),
  water_glasses smallint not null check (water_glasses between 0 and 30),
  exercise_minutes smallint not null check (exercise_minutes between 0 and 600),
  note text,
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

create index if not exists entries_user_date_idx on public.entries (user_id, date desc);

-- We talk to these tables only via the service running with the anon key, but we're
-- still bypassing Supabase Row Level Security on purpose. Do NOT rely on RLS here:
-- access control is enforced in the Next.js API routes using the JWT cookie.
-- If you're worried about direct anon-key access from a browser, switch to the
-- service-role key on the server and revoke anon read/write on these tables.
