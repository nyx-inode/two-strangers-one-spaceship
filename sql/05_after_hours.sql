-- TWO STRANGERS, ONE SPACESHIP: After Hours AIRLOCK (SD-12, task 12.1)
-- APPLY ONCE, before sql/08_after_hours_category_agreement.sql. Run after 01_schema.sql, 02_rls.sql, 03_rpc.sql,
-- 04_compute_ending.sql and seed_outcomes.sql, as the database owner. It only ADDS objects and replaces AIRLOCK functions
-- in place. It does not change existing tables, RPCs, compute_ending, grants on existing tables or the Realtime publication.
-- REPLAY GUARD: the first statement below refuses to run once sql/08 is installed (Spicy columns or the v2 marker exist).
-- It raises before any change, so a refused replay leaves the database exactly as it was. The whole file is one transaction.
-- Functions defined here (set_after_hours_consent with three arguments, set_after_hours_level with two, open_round and
-- seal_answer without the Spicy gate) are obsolete after sql/08. Never restore them on a migrated database.
--
-- AIRLOCK 2.0 compatibility: prediction columns and the optional prediction RPC parameters are
-- retained as a non-destructive legacy read/call surface, but new seals do not write or evaluate
-- predictions. The current contract has no separate round category beyond `kind`, so no category
-- column or API is added here; that would be a generator/UI contract change.
--
-- SCHEMA (minimum)
--   after_hours_sessions     one row per play session; at most one non-ended session per room
--                            (partial unique index). Holds the server-issued seed, each player's
--                            consent and level, effective_level (generated: least of both levels,
--                            null until both chose), pressure (0..10) and round_number.
--   after_hours_rounds       one row per round: fingerprint (not prompt text), kind, level snapshot,
--                            sealed/revealed/skipped flags. override_text/override_author_role exist
--                            only for Manual Override: the authored QUESTION, visible to both from
--                            the moment the round is opened (opening is the "send" after the
--                            author's client-side review).
--   after_hours_answers      the intimate data. unique(round_id, user_id).
--   after_hours_fingerprints the only long-term history (room_id, fingerprint, used_at). No answers.
--
-- PRIVACY MODEL
--   * Clients get SELECT only, on all four tables. No client INSERT/UPDATE/DELETE. All writes go
--     through SECURITY DEFINER RPCs (fixed search_path, owner postgres, revoked from public/anon,
--     granted to authenticated).
--   * after_hours_answers select policy mirrors decisions_select: own row always (while the session
--     is open and under 24 h old); partner row only once the round is revealed, is not skipped,
--     is not a black_box round, and the caller is a room member.
--   * Black Box: partner rows of black_box rounds are NEVER selectable from the table. After both
--     players have sealed, texts are available only through after_hours_reveal(p_round), which
--     returns the texts WITHOUT user ids or roles, in an order derived from a hash of the text (so
--     seal order is not exposed). Limit: with exactly two players each person knows which text is
--     their own, so the other is by elimination the partner's. The design guarantees that the data
--     model and API never link a text to the partner; framing that as a game is a UI matter.
--   * Fingerprints are readable by room members directly (policy), not through an RPC: the client
--     generator (12.2) needs the whole room history for token-overlap deduplication, a plain SELECT
--     is cheapest, and a fingerprint carries only the signature of a prompt both players already
--     saw. It never holds answers. Written only by open_round.
--
-- REALTIME
--   The publication is NOT touched. Answers are never published. Clients use the existing 5 s
--   polling for sessions and rounds; security.md keeps Realtime at its five tables.
--
-- PURGE RULES
--   end_after_hours deletes the session's rounds (answers cascade) at once and marks it ended.
--   A session older than 24 h counts as ended: its RPCs raise session_ended and RLS hides its
--   answers. start_after_hours (whole room) and open_round (other sessions of the room) delete
--   rounds and answers of ended or stale sessions and mark stale ones ended.
--
-- LEVELS
--   Each player stores their own level 1..4. effective_level = least(captain, copilot). Lowering
--   by either player therefore takes effect immediately; raising the effective level needs both
--   players to raise their own level. No special code is needed.
--
-- ERROR CODES
--   not_member, room_not_completed, no_consent, bad_level, bad_input, wrong_round,
--   duplicate_prompt, session_ended. seal_answer returns already_locked = true on a repeat.
--
-- Text caps: at most 500 characters per answer, 280 per legacy prediction/override, and 1 KB per field.

begin;

-- Replay guard. Runs before any DDL in this file.
do $$
begin
  if exists (select 1 from information_schema.columns
              where table_schema = 'public' and table_name = 'after_hours_sessions'
                and column_name in ('captain_spicy_consent', 'copilot_spicy_consent'))
     or coalesce(obj_description((to_regclass('public.after_hours_sessions'))::oid, 'pg_class')
                   = 'AIRLOCK category agreement v2', false)
  then
    raise exception 'sql/05 must not be re-applied after sql/08 (AIRLOCK v2 is installed). Nothing was changed.';
  end if;
end $$;

create table if not exists public.after_hours_sessions (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  status text not null default 'consent' check (status in ('consent', 'active', 'ended')),
  seed bigint not null,
  captain_level smallint check (captain_level is null or captain_level between 1 and 4),
  copilot_level smallint check (copilot_level is null or copilot_level between 1 and 4),
  captain_consent boolean not null default false,
  copilot_consent boolean not null default false,
  effective_level smallint generated always as (
    case when captain_level is not null and copilot_level is not null
         then least(captain_level, copilot_level) end
  ) stored,
  pressure integer not null default 0 check (pressure between 0 and 10),
  round_number integer not null default 0 check (round_number between 0 and 200),
  created_at timestamptz not null default now(),
  ended_at timestamptz,
  check (status <> 'active' or (captain_consent and copilot_consent))
);
create unique index if not exists after_hours_one_open_session
  on public.after_hours_sessions (room_id)
  where status <> 'ended';

create table if not exists public.after_hours_rounds (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.after_hours_sessions(id) on delete cascade,
  room_id uuid not null references public.rooms(id) on delete cascade,
  round_number integer not null check (round_number between 1 and 200),
  fingerprint text not null check (fingerprint ~ '^[a-z0-9:_-]{8,128}$'),
  kind text not null check (kind in ('standard', 'override', 'black_box', 'hold_breath')),
  level smallint check (level is null or level between 1 and 4),
  override_author_role text check (override_author_role is null or override_author_role in ('captain', 'copilot')),
  override_text text check (override_text is null or (char_length(override_text) between 1 and 280 and octet_length(override_text) <= 1024)),
  captain_sealed boolean not null default false,
  copilot_sealed boolean not null default false,
  revealed boolean not null default false,
  skipped boolean not null default false,
  created_at timestamptz not null default now(),
  unique (session_id, round_number),
  check ((kind = 'override') = (override_text is not null)),
  check ((override_text is null) = (override_author_role is null))
);

create table if not exists public.after_hours_answers (
  round_id uuid not null references public.after_hours_rounds(id) on delete cascade,
  user_id uuid not null,
  answer_choice integer check (answer_choice is null or answer_choice between 0 and 3),
  answer_text text check (answer_text is null or (char_length(answer_text) between 1 and 500 and octet_length(answer_text) <= 1024)),
  -- AIRLOCK 1.x compatibility columns. AIRLOCK 2.0 leaves them in place but does not write or evaluate them.
  prediction_choice integer check (prediction_choice is null or prediction_choice between 0 and 3),
  prediction_text text check (prediction_text is null or (char_length(prediction_text) between 1 and 280 and octet_length(prediction_text) <= 1024)),
  created_at timestamptz not null default now(),
  primary key (round_id, user_id),
  check (answer_choice is not null or answer_text is not null)
);

create table if not exists public.after_hours_fingerprints (
  room_id uuid not null references public.rooms(id) on delete cascade,
  fingerprint text not null check (fingerprint ~ '^[a-z0-9:_-]{8,128}$'),
  used_at timestamptz not null default now(),
  primary key (room_id, fingerprint)
);

alter table public.after_hours_sessions enable row level security;
alter table public.after_hours_rounds enable row level security;
alter table public.after_hours_answers enable row level security;
alter table public.after_hours_fingerprints enable row level security;

-- Supabase default privileges may grant new tables to client roles; close them explicitly.
revoke all on table public.after_hours_sessions, public.after_hours_rounds,
  public.after_hours_answers, public.after_hours_fingerprints
  from public, anon, authenticated;
grant select on public.after_hours_sessions, public.after_hours_rounds,
  public.after_hours_answers, public.after_hours_fingerprints to authenticated;

drop policy if exists after_hours_sessions_select on public.after_hours_sessions;
create policy after_hours_sessions_select on public.after_hours_sessions for select to authenticated
  using (public.is_room_member(room_id));

drop policy if exists after_hours_rounds_select on public.after_hours_rounds;
create policy after_hours_rounds_select on public.after_hours_rounds for select to authenticated
  using (public.is_room_member(room_id));

drop policy if exists after_hours_answers_select on public.after_hours_answers;
create policy after_hours_answers_select on public.after_hours_answers for select to authenticated
  using (
    exists (
      select 1
        from public.after_hours_rounds r
        join public.after_hours_sessions s on s.id = r.session_id
       where r.id = after_hours_answers.round_id
         and s.status <> 'ended'
         and s.created_at > now() - interval '24 hours'
         and public.is_room_member(r.room_id)
         and (
           after_hours_answers.user_id = auth.uid()
           or (r.revealed and not r.skipped and r.kind <> 'black_box')
         )
    )
  );

drop policy if exists after_hours_fingerprints_select on public.after_hours_fingerprints;
create policy after_hours_fingerprints_select on public.after_hours_fingerprints for select to authenticated
  using (public.is_room_member(room_id));

-- start_after_hours: unlock check, purge, create or return the open session.
create or replace function public.start_after_hours(p_room_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_room public.rooms%rowtype;
  v_session public.after_hours_sessions%rowtype;
begin
  if auth.uid() is null
     or not exists (select 1 from public.players where room_id = p_room_id and user_id = auth.uid()) then
    raise exception 'not_member';
  end if;
  select * into v_room from public.rooms where id = p_room_id for update;
  if v_room.status <> 'completed' then raise exception 'room_not_completed'; end if;

  update public.after_hours_sessions
     set status = 'ended', ended_at = coalesce(ended_at, now())
   where room_id = p_room_id and status <> 'ended'
     and created_at < now() - interval '24 hours';
  delete from public.after_hours_rounds r
   using public.after_hours_sessions s
   where s.id = r.session_id and s.room_id = p_room_id and s.status = 'ended';

  select * into v_session from public.after_hours_sessions
   where room_id = p_room_id and status <> 'ended';
  if not found then
    insert into public.after_hours_sessions (room_id, seed)
    values (p_room_id, ('x' || encode(extensions.gen_random_bytes(7), 'hex'))::bit(56)::bigint)
    returning * into v_session;
  end if;
  return to_jsonb(v_session);
end;
$$;
alter function public.start_after_hours(uuid) owner to postgres;
revoke all on function public.start_after_hours(uuid) from public, anon;
grant execute on function public.start_after_hours(uuid) to authenticated;

create or replace function public.set_after_hours_consent(
  p_session uuid,
  p_confirm_adult boolean,
  p_level integer
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_session public.after_hours_sessions%rowtype;
  v_role text;
begin
  if auth.uid() is null then raise exception 'not_member'; end if;
  select * into v_session from public.after_hours_sessions where id = p_session;
  if not found then raise exception 'not_member'; end if;
  select role into v_role from public.players
   where room_id = v_session.room_id and user_id = auth.uid();
  if not found then raise exception 'not_member'; end if;
  if p_confirm_adult is distinct from true then raise exception 'no_consent'; end if;
  if p_level is null or p_level not between 1 and 4 then raise exception 'bad_level'; end if;

  select * into v_session from public.after_hours_sessions where id = p_session for update;
  if v_session.status = 'ended' or v_session.created_at < now() - interval '24 hours' then
    raise exception 'session_ended';
  end if;

  update public.after_hours_sessions set
    captain_consent = captain_consent or v_role = 'captain',
    copilot_consent = copilot_consent or v_role = 'copilot',
    captain_level = case when v_role = 'captain' then p_level else captain_level end,
    copilot_level = case when v_role = 'copilot' then p_level else copilot_level end
   where id = p_session returning * into v_session;
  if v_session.status = 'consent' and v_session.captain_consent and v_session.copilot_consent then
    update public.after_hours_sessions set status = 'active'
     where id = p_session returning * into v_session;
  end if;
  return to_jsonb(v_session);
end;
$$;
alter function public.set_after_hours_consent(uuid, boolean, integer) owner to postgres;
revoke all on function public.set_after_hours_consent(uuid, boolean, integer) from public, anon;
grant execute on function public.set_after_hours_consent(uuid, boolean, integer) to authenticated;

create or replace function public.set_after_hours_level(p_session uuid, p_level integer)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_session public.after_hours_sessions%rowtype;
  v_role text;
begin
  if auth.uid() is null then raise exception 'not_member'; end if;
  select * into v_session from public.after_hours_sessions where id = p_session;
  if not found then raise exception 'not_member'; end if;
  select role into v_role from public.players
   where room_id = v_session.room_id and user_id = auth.uid();
  if not found then raise exception 'not_member'; end if;
  if p_level is null or p_level not between 1 and 4 then raise exception 'bad_level'; end if;

  select * into v_session from public.after_hours_sessions where id = p_session for update;
  if v_session.status = 'ended' or v_session.created_at < now() - interval '24 hours' then
    raise exception 'session_ended';
  end if;
  if not ((v_role = 'captain' and v_session.captain_consent)
          or (v_role = 'copilot' and v_session.copilot_consent)) then
    raise exception 'no_consent';
  end if;

  update public.after_hours_sessions set
    captain_level = case when v_role = 'captain' then p_level else captain_level end,
    copilot_level = case when v_role = 'copilot' then p_level else copilot_level end
   where id = p_session returning * into v_session;
  return to_jsonb(v_session);
end;
$$;
alter function public.set_after_hours_level(uuid, integer) owner to postgres;
revoke all on function public.set_after_hours_level(uuid, integer) from public, anon;
grant execute on function public.set_after_hours_level(uuid, integer) to authenticated;

-- open_round: idempotent on p_expected_round (the number of the round to open).
create or replace function public.open_round(
  p_session uuid,
  p_expected_round integer,
  p_fingerprint text,
  p_kind text,
  p_override_text text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_session public.after_hours_sessions%rowtype;
  v_round public.after_hours_rounds%rowtype;
  v_prev public.after_hours_rounds%rowtype;
  v_role text;
  v_override text;
begin
  if auth.uid() is null then raise exception 'not_member'; end if;
  select * into v_session from public.after_hours_sessions where id = p_session;
  if not found then raise exception 'not_member'; end if;
  select role into v_role from public.players
   where room_id = v_session.room_id and user_id = auth.uid();
  if not found then raise exception 'not_member'; end if;

  select * into v_session from public.after_hours_sessions where id = p_session for update;
  if v_session.status = 'ended' or v_session.created_at < now() - interval '24 hours' then
    raise exception 'session_ended';
  end if;
  if v_session.status <> 'active' then raise exception 'no_consent'; end if;
  if p_expected_round is null or p_expected_round not between 1 and 200 then
    raise exception 'wrong_round';
  end if;

  if v_session.round_number = p_expected_round then
    select * into v_round from public.after_hours_rounds
     where session_id = p_session and round_number = p_expected_round;
    return jsonb_build_object('round', to_jsonb(v_round), 'already_open', true);
  end if;
  if v_session.round_number + 1 <> p_expected_round then raise exception 'wrong_round'; end if;
  if v_session.round_number > 0 then
    select * into v_prev from public.after_hours_rounds
     where session_id = p_session and round_number = v_session.round_number;
    if found and not v_prev.revealed then raise exception 'wrong_round'; end if;
  end if;

  if p_fingerprint is null or p_fingerprint !~ '^[a-z0-9:_-]{8,128}$' then raise exception 'bad_input'; end if;
  if p_kind is null or p_kind not in ('standard', 'override', 'black_box', 'hold_breath') then
    raise exception 'bad_input';
  end if;
  if p_kind = 'override' then
    v_override := btrim(coalesce(p_override_text, ''));
    if char_length(v_override) not between 1 and 280 or octet_length(v_override) > 1024 then
      raise exception 'bad_input';
    end if;
  elsif p_override_text is not null then
    raise exception 'bad_input';
  end if;

  -- Purge ended or stale sessions of this room (never the open one, checked above).
  update public.after_hours_sessions
     set status = 'ended', ended_at = coalesce(ended_at, now())
   where room_id = v_session.room_id and status <> 'ended' and id <> p_session
     and created_at < now() - interval '24 hours';
  delete from public.after_hours_rounds r
   using public.after_hours_sessions s
   where s.id = r.session_id and s.room_id = v_session.room_id
     and s.status = 'ended' and s.id <> p_session;

  if exists (select 1 from public.after_hours_fingerprints
              where room_id = v_session.room_id and fingerprint = p_fingerprint) then
    raise exception 'duplicate_prompt';
  end if;
  insert into public.after_hours_fingerprints (room_id, fingerprint)
  values (v_session.room_id, p_fingerprint);
  insert into public.after_hours_rounds (
    session_id, room_id, round_number, fingerprint, kind, level, override_author_role, override_text
  ) values (
    p_session, v_session.room_id, p_expected_round, p_fingerprint, p_kind, v_session.effective_level,
    case when p_kind = 'override' then v_role end, v_override
  ) returning * into v_round;
  update public.after_hours_sessions set round_number = p_expected_round
   where id = p_session returning * into v_session;
  return jsonb_build_object('round', to_jsonb(v_round), 'already_open', false);
exception
  when unique_violation then
    raise exception 'duplicate_prompt';
end;
$$;
alter function public.open_round(uuid, integer, text, text, text) owner to postgres;
revoke all on function public.open_round(uuid, integer, text, text, text) from public, anon;
grant execute on function public.open_round(uuid, integer, text, text, text) to authenticated;

-- seal_answer keeps the legacy prediction parameters optional so already-deployed AIRLOCK 1.x
-- clients continue to resolve the RPC. AIRLOCK 2.0 ignores them and stores answer data only.
create or replace function public.seal_answer(
  p_round uuid,
  p_answer_choice integer default null,
  p_answer_text text default null,
  p_prediction_choice integer default null, -- legacy, accepted but ignored
  p_prediction_text text default null        -- legacy, accepted but ignored
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_round public.after_hours_rounds%rowtype;
  v_session public.after_hours_sessions%rowtype;
  v_mine public.after_hours_answers%rowtype;
  v_partner public.after_hours_answers%rowtype;
  v_role text;
  v_locked boolean;
  v_answer text := case when p_answer_text is null then null else btrim(p_answer_text) end;
  v_texts jsonb := null;
begin
  if auth.uid() is null then raise exception 'not_member'; end if;
  select * into v_round from public.after_hours_rounds where id = p_round;
  if not found then raise exception 'wrong_round'; end if;
  select role into v_role from public.players
   where room_id = v_round.room_id and user_id = auth.uid();
  if not found then raise exception 'not_member'; end if;

  select * into v_session from public.after_hours_sessions where id = v_round.session_id for update;
  if v_session.status = 'ended' or v_session.created_at < now() - interval '24 hours' then
    raise exception 'session_ended';
  end if;
  select * into v_round from public.after_hours_rounds where id = p_round for update;
  if not found then raise exception 'wrong_round'; end if;

  select * into v_mine from public.after_hours_answers
   where round_id = p_round and user_id = auth.uid();
  v_locked := found;

  if not v_locked then
    if v_round.revealed then raise exception 'wrong_round'; end if;
    if p_answer_choice is not null and p_answer_choice not between 0 and 3 then raise exception 'bad_input'; end if;
    if v_answer is not null and (char_length(v_answer) not between 1 and 500 or octet_length(v_answer) > 1024) then
      raise exception 'bad_input';
    end if;
    if p_answer_choice is null and v_answer is null then raise exception 'bad_input'; end if;
    if v_round.kind = 'black_box' and (v_answer is null or p_answer_choice is not null) then
      raise exception 'bad_input';
    end if;

    -- Prediction arguments remain accepted for deployed AIRLOCK 1.x callers, but are deliberately
    -- not copied into the new row. This keeps AIRLOCK 2.0 independent without dropping legacy data.
    insert into public.after_hours_answers
      (round_id, user_id, answer_choice, answer_text)
    values (p_round, auth.uid(), p_answer_choice, v_answer)
    returning * into v_mine;
    update public.after_hours_rounds set
      captain_sealed = captain_sealed or v_role = 'captain',
      copilot_sealed = copilot_sealed or v_role = 'copilot'
     where id = p_round returning * into v_round;

    if v_round.captain_sealed and v_round.copilot_sealed then
      update public.after_hours_rounds set revealed = true
       where id = p_round returning * into v_round;
    end if;
  end if;

  if v_round.revealed and not v_round.skipped then
    if v_round.kind = 'black_box' then
      select coalesce(jsonb_agg(x.answer_text order by x.k), '[]'::jsonb) into v_texts
        from (select a.answer_text, md5(a.answer_text || p_round::text) as k
                from public.after_hours_answers a where a.round_id = p_round) x;
    else
      select * into v_partner from public.after_hours_answers
       where round_id = p_round and user_id <> auth.uid();
    end if;
  end if;

  return jsonb_build_object(
    'round_id', p_round,
    'already_locked', v_locked,
    'revealed', v_round.revealed,
    'pressure', v_session.pressure,
    'my_answer', jsonb_build_object(
      'answer_choice', v_mine.answer_choice, 'answer_text', v_mine.answer_text,
      'prediction_choice', v_mine.prediction_choice, 'prediction_text', v_mine.prediction_text),
    'partner_answer', case
      when v_round.revealed and not v_round.skipped and v_round.kind <> 'black_box' then
        jsonb_build_object(
          'answer_choice', v_partner.answer_choice, 'answer_text', v_partner.answer_text,
          'prediction_choice', v_partner.prediction_choice, 'prediction_text', v_partner.prediction_text)
      else null end,
    'texts', v_texts
  );
end;
$$;
alter function public.seal_answer(uuid, integer, text, integer, text) owner to postgres;
revoke all on function public.seal_answer(uuid, integer, text, integer, text) from public, anon;
grant execute on function public.seal_answer(uuid, integer, text, integer, text) to authenticated;

-- after_hours_reveal: the only way to read a revealed Black Box. No user ids, shuffled by hash.
create or replace function public.after_hours_reveal(p_round uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_round public.after_hours_rounds%rowtype;
  v_session public.after_hours_sessions%rowtype;
  v_out jsonb;
begin
  if auth.uid() is null then raise exception 'not_member'; end if;
  select * into v_round from public.after_hours_rounds where id = p_round;
  if not found then raise exception 'wrong_round'; end if;
  if not exists (select 1 from public.players
                  where room_id = v_round.room_id and user_id = auth.uid()) then
    raise exception 'not_member';
  end if;
  select * into v_session from public.after_hours_sessions where id = v_round.session_id;
  if v_session.status = 'ended' or v_session.created_at < now() - interval '24 hours' then
    raise exception 'session_ended';
  end if;
  if not v_round.revealed or v_round.skipped then raise exception 'wrong_round'; end if;

  if v_round.kind = 'black_box' then
    select coalesce(jsonb_agg(x.answer_text order by x.k), '[]'::jsonb) into v_out
      from (select a.answer_text, md5(a.answer_text || p_round::text) as k
              from public.after_hours_answers a where a.round_id = p_round) x;
    return jsonb_build_object('round_id', p_round, 'kind', v_round.kind, 'texts', v_out);
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
           'role', p.role, 'answer_choice', a.answer_choice, 'answer_text', a.answer_text,
           'prediction_choice', a.prediction_choice, 'prediction_text', a.prediction_text)
           order by p.role), '[]'::jsonb) into v_out
    from public.after_hours_answers a
    join public.players p on p.user_id = a.user_id and p.room_id = v_round.room_id
   where a.round_id = p_round;
  return jsonb_build_object('round_id', p_round, 'kind', v_round.kind, 'answers', v_out);
end;
$$;
alter function public.after_hours_reveal(uuid) owner to postgres;
revoke all on function public.after_hours_reveal(uuid) from public, anon;
grant execute on function public.after_hours_reveal(uuid) to authenticated;

-- skip_round: "Seal the hatch". No penalty; any sealed answers are deleted.
create or replace function public.skip_round(p_round uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_round public.after_hours_rounds%rowtype;
  v_session public.after_hours_sessions%rowtype;
begin
  if auth.uid() is null then raise exception 'not_member'; end if;
  select * into v_round from public.after_hours_rounds where id = p_round;
  if not found then raise exception 'wrong_round'; end if;
  if not exists (select 1 from public.players
                  where room_id = v_round.room_id and user_id = auth.uid()) then
    raise exception 'not_member';
  end if;

  select * into v_session from public.after_hours_sessions where id = v_round.session_id for update;
  if v_session.status = 'ended' or v_session.created_at < now() - interval '24 hours' then
    raise exception 'session_ended';
  end if;
  select * into v_round from public.after_hours_rounds where id = p_round for update;
  if not found then raise exception 'wrong_round'; end if;
  if v_round.skipped then
    return jsonb_build_object('round_id', p_round, 'skipped', true, 'revealed', true);
  end if;
  if v_round.revealed then raise exception 'wrong_round'; end if;

  delete from public.after_hours_answers where round_id = p_round;
  update public.after_hours_rounds
     set skipped = true, revealed = true, captain_sealed = false, copilot_sealed = false
   where id = p_round;
  return jsonb_build_object('round_id', p_round, 'skipped', true, 'revealed', true);
end;
$$;
alter function public.skip_round(uuid) owner to postgres;
revoke all on function public.skip_round(uuid) from public, anon;
grant execute on function public.skip_round(uuid) to authenticated;

-- end_after_hours: deletes every round and answer of the session now; fingerprints stay.
create or replace function public.end_after_hours(p_session uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_session public.after_hours_sessions%rowtype;
begin
  if auth.uid() is null then raise exception 'not_member'; end if;
  select * into v_session from public.after_hours_sessions where id = p_session;
  if not found
     or not exists (select 1 from public.players
                     where room_id = v_session.room_id and user_id = auth.uid()) then
    raise exception 'not_member';
  end if;
  select * into v_session from public.after_hours_sessions where id = p_session for update;
  delete from public.after_hours_rounds where session_id = p_session;
  if v_session.status <> 'ended' then
    update public.after_hours_sessions set status = 'ended', ended_at = now()
     where id = p_session returning * into v_session;
  end if;
  return to_jsonb(v_session);
end;
$$;
alter function public.end_after_hours(uuid) owner to postgres;
revoke all on function public.end_after_hours(uuid) from public, anon;
grant execute on function public.end_after_hours(uuid) to authenticated;

commit;
