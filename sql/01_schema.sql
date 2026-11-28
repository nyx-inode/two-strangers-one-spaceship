-- TWO STRANGERS, ONE SPACESHIP: P0 schema
-- Run as the Supabase database owner. The browser receives no table-write grants.
create extension if not exists pgcrypto;

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  captain_user_id uuid not null,
  status text not null default 'waiting' check (status in ('waiting', 'active', 'completed')),
  current_mission integer not null default 1 check (current_mission between 1 and 5),
  ending_code text check (ending_code is null or char_length(ending_code) <= 128),
  created_at timestamptz not null default now()
);

create table if not exists public.room_invites (
  room_id uuid primary key references public.rooms(id) on delete cascade,
  invite_hash bytea not null check (octet_length(invite_hash) = 32),
  created_at timestamptz not null default now()
);
create unique index if not exists room_invites_hash_uq on public.room_invites (invite_hash);

create table if not exists public.players (
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null,
  role text not null check (role in ('captain', 'copilot')),
  last_seen timestamptz not null default now(),
  primary key (room_id, user_id),
  unique (room_id, role)
);

create table if not exists public.missions (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  mission_number integer not null check (mission_number between 1 and 5),
  captain_submitted boolean not null default false,
  copilot_submitted boolean not null default false,
  revealed boolean not null default false,
  outcome_category text check (outcome_category is null or outcome_category in ('harmony', 'chaos', 'standoff', 'mischief', 'blunder')),
  collectible_code text check (collectible_code is null or collectible_code in ('emergency_chocolate', 'useless_compass', 'broken_navigation', 'last_brain_cell', 'alien_souvenir', 'golden_ticket')),
  created_at timestamptz not null default now(),
  unique (room_id, mission_number)
);

create table if not exists public.decisions (
  mission_id uuid not null references public.missions(id) on delete cascade,
  user_id uuid not null,
  choice integer not null check (choice between 0 and 3),
  created_at timestamptz not null default now(),
  primary key (mission_id, user_id)
);

create table if not exists public.ships_log_entries (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  kind text not null check (kind in ('mission', 'inside_joke', 'alien', 'secret')),
  mission_number integer check (mission_number is null or mission_number between 1 and 5),
  author_id uuid,
  text text,
  payload jsonb,
  created_at timestamptz not null default now(),
  check (text is null or char_length(text) <= 1000),
  check (kind <> 'inside_joke' or char_length(text) between 1 and 140)
);
create unique index if not exists one_mission_entry
  on public.ships_log_entries (room_id, mission_number)
  where kind = 'mission';

create table if not exists public.collectibles (
  room_id uuid not null references public.rooms(id) on delete cascade,
  code text not null check (code in ('emergency_chocolate', 'useless_compass', 'broken_navigation', 'last_brain_cell', 'alien_souvenir', 'golden_ticket')),
  discovered_at timestamptz not null default now(),
  primary key (room_id, code)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  author_id uuid not null,
  recipient_id uuid not null,
  body text not null check (char_length(body) between 1 and 280),
  reveal_at_mission integer not null check (reveal_at_mission between 2 and 5),
  created_at timestamptz not null default now(),
  check (octet_length(body) <= 1024)
);

create table if not exists public.mission_outcomes (
  mission_number integer not null check (mission_number between 1 and 5),
  captain_choice integer not null check (captain_choice between 0 and 3),
  copilot_choice integer not null check (copilot_choice between 0 and 3),
  outcome_category text not null check (outcome_category in ('harmony', 'chaos', 'standoff', 'mischief', 'blunder')),
  collectible_code text check (collectible_code is null or collectible_code in ('emergency_chocolate', 'useless_compass', 'broken_navigation', 'last_brain_cell', 'alien_souvenir', 'golden_ticket')),
  primary key (mission_number, captain_choice, copilot_choice)
);
