-- GESSICA MARQUES | NIVEL 2
-- Shared mentor/participant state. Run once in Supabase SQL Editor.
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.program_participants (
  id uuid primary key,
  display_name text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.program_invite_codes (
  code_hash text primary key,
  participant_id uuid not null references public.program_participants(id) on delete cascade,
  role text not null check (role in ('mentor','mentee')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.program_memberships (
  user_id uuid not null references auth.users(id) on delete cascade,
  participant_id uuid not null references public.program_participants(id) on delete cascade,
  role text not null check (role in ('mentor','mentee')),
  created_at timestamptz not null default now(),
  primary key (user_id, participant_id)
);
create table if not exists public.program_state (
  participant_id uuid primary key references public.program_participants(id) on delete cascade,
  data jsonb not null default '{"days":{},"foods":{},"workouts":{},"cardios":{},"recovery":{},"baseline":{},"mentorNotes":[]}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.program_participants (id, display_name)
values ('a3b4b4a2-8e7f-4e18-9e6d-2c7d4b920261', 'Gessica Marques')
on conflict (id) do nothing;
insert into public.program_invite_codes (code_hash, participant_id, role)
values
('9886fcecdc7e0cffdbff11ba6f193fbc627f060946fa372ba52b46c513d50b31', 'a3b4b4a2-8e7f-4e18-9e6d-2c7d4b920261', 'mentor'),
('92c540212abd690c6713fe918a355c24281a1a045ef1ccde8a4b7e66f1d5b82e', 'a3b4b4a2-8e7f-4e18-9e6d-2c7d4b920261', 'mentee')
on conflict (code_hash) do nothing;
insert into public.program_state (participant_id)
values ('a3b4b4a2-8e7f-4e18-9e6d-2c7d4b920261')
on conflict (participant_id) do nothing;

create or replace function public.join_program(p_code text)
returns jsonb language plpgsql security definer
set search_path = public, extensions, auth
as $$
declare v_invite public.program_invite_codes%rowtype;
begin
  if auth.uid() is null then raise exception 'Sessão não autenticada'; end if;
  select * into v_invite from public.program_invite_codes
  where code_hash = encode(extensions.digest(convert_to(trim(p_code), 'UTF8'), 'sha256'), 'hex')
    and active = true;
  if not found then raise exception 'Código de acesso inválido'; end if;
  insert into public.program_memberships (user_id, participant_id, role)
  values (auth.uid(), v_invite.participant_id, v_invite.role)
  on conflict (user_id, participant_id) do update set role = excluded.role;
  return jsonb_build_object('participant_id', v_invite.participant_id, 'role', v_invite.role);
end;
$$;

alter table public.program_participants enable row level security;
alter table public.program_invite_codes enable row level security;
alter table public.program_memberships enable row level security;
alter table public.program_state enable row level security;
revoke all on public.program_invite_codes from anon, authenticated;
revoke all on public.program_memberships from anon, authenticated;
revoke all on public.program_participants from anon, authenticated;
grant select on public.program_participants to authenticated;
grant select, insert, update on public.program_state to authenticated;

drop policy if exists participant_read_self on public.program_participants;
create policy participant_read_self on public.program_participants for select to authenticated
using (exists (select 1 from public.program_memberships m where m.user_id = auth.uid() and m.participant_id = program_participants.id));
drop policy if exists state_read_member on public.program_state;
create policy state_read_member on public.program_state for select to authenticated
using (exists (select 1 from public.program_memberships m where m.user_id = auth.uid() and m.participant_id = program_state.participant_id));
drop policy if exists state_insert_member on public.program_state;
create policy state_insert_member on public.program_state for insert to authenticated
with check (exists (select 1 from public.program_memberships m where m.user_id = auth.uid() and m.participant_id = program_state.participant_id));
drop policy if exists state_update_member on public.program_state;
create policy state_update_member on public.program_state for update to authenticated
using (exists (select 1 from public.program_memberships m where m.user_id = auth.uid() and m.participant_id = program_state.participant_id))
with check (exists (select 1 from public.program_memberships m where m.user_id = auth.uid() and m.participant_id = program_state.participant_id));
grant execute on function public.join_program(text) to authenticated;
