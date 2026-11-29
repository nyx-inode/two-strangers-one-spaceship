-- TWO STRANGERS, ONE SPACESHIP: read-only ELYSIUM voucher snapshots
-- UNAPPLIED MIGRATION. Run only after review, against a throwaway database first.
-- The public route receives a one-time bearer token and can read only a frozen list of the owner's
-- discovered individual vouchers. It never receives a room id, player id or redemption entitlement.

create table if not exists public.elysium_public_snapshots (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  owner_user_id uuid not null,
  token_hash bytea not null check (octet_length(token_hash) = 32),
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);
create unique index if not exists elysium_public_snapshots_token_uq
  on public.elysium_public_snapshots (token_hash);
alter table public.elysium_public_snapshots enable row level security;
revoke all on table public.elysium_public_snapshots from public, anon, authenticated;

-- The owner receives the plaintext token once. The snapshot contains only that owner's
-- discovered voucher ids, reward ids, discovery times and presentation status.
create or replace function public.create_elysium_public_snapshot(p_room_id uuid)
returns table (snapshot_id uuid, access_token text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_id uuid := extensions.gen_random_uuid();
  v_token text := encode(extensions.gen_random_bytes(16), 'hex');
  v_payload jsonb;
begin
  if auth.uid() is null
     or not exists (select 1 from public.players where room_id = p_room_id and user_id = auth.uid()) then
    raise exception 'not_member';
  end if;

  select jsonb_build_object(
    'version', 1,
    'vouchers', coalesce(jsonb_agg(jsonb_build_object(
      'treasure_id', e.treasure_id,
      'reward_id', e.reward_id,
      'status', e.status,
      'discovered_at', d.discovered_at
    ) order by e.treasure_id), '[]'::jsonb)
  ) into v_payload
  from public.elysium_entitlements e
  join public.elysium_discoveries d
    on d.room_id = e.room_id and d.treasure_id = e.treasure_id
  where e.room_id = p_room_id and e.owner_user_id = auth.uid();

  insert into public.elysium_public_snapshots (id, room_id, owner_user_id, token_hash, payload)
  values (v_id, p_room_id, auth.uid(), extensions.digest(v_token, 'sha256'), v_payload);
  return query select v_id, v_token;
end;
$$;
alter function public.create_elysium_public_snapshot(uuid) owner to postgres;
revoke all on function public.create_elysium_public_snapshot(uuid) from public, anon;
grant execute on function public.create_elysium_public_snapshot(uuid) to authenticated;

create or replace function public.revoke_elysium_public_snapshot(p_snapshot_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then raise exception 'not_member'; end if;
  update public.elysium_public_snapshots
     set revoked_at = coalesce(revoked_at, now())
   where id = p_snapshot_id and owner_user_id = auth.uid();
  if not found then raise exception 'snapshot_not_found'; end if;
  return true;
end;
$$;
alter function public.revoke_elysium_public_snapshot(uuid) owner to postgres;
revoke all on function public.revoke_elysium_public_snapshot(uuid) from public, anon;
grant execute on function public.revoke_elysium_public_snapshot(uuid) to authenticated;

-- Deliberately the only public read surface. Invalid, revoked and malformed tokens are
-- indistinguishable. No room or redemption RPC is called or exposed by this function.
create or replace function public.read_elysium_public_snapshot(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_payload jsonb;
begin
  if p_token is null or p_token !~ '^[0-9a-fA-F]{32}$' then
    raise exception 'invalid_snapshot';
  end if;
  select s.payload into v_payload
    from public.elysium_public_snapshots s
   where s.token_hash = extensions.digest(lower(p_token), 'sha256')
     and s.revoked_at is null;
  if v_payload is null then raise exception 'invalid_snapshot'; end if;
  return v_payload;
end;
$$;
alter function public.read_elysium_public_snapshot(text) owner to postgres;
revoke all on function public.read_elysium_public_snapshot(text) from public, anon, authenticated;
grant execute on function public.read_elysium_public_snapshot(text) to anon, authenticated;
