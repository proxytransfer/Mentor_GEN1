-- GESSICA MARQUES | NIVEL 2 — MULTI-MENTORADOS
-- Execute SOMENTE esta migration no SQL Editor do Supabase.
-- Plano Free: sem limite artificial de mentorados. Limite prático: recursos do projeto.

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.program_mentors (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.program_participants (
  id uuid primary key default gen_random_uuid(),
  mentor_id uuid not null references public.program_mentors(id) on delete cascade,
  display_name text not null,
  status text not null default 'active' check (status in ('active','closed')),
  created_at timestamptz not null default now(),
  closed_at timestamptz
);

create table if not exists public.program_invite_codes (
  code_hash text primary key,
  mentor_id uuid not null references public.program_mentors(id) on delete cascade,
  participant_id uuid references public.program_participants(id) on delete cascade,
  role text not null check (role in ('mentor','mentee')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check ((role = 'mentor' and participant_id is null) or (role = 'mentee' and participant_id is not null))
);

create table if not exists public.program_memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mentor_id uuid not null references public.program_mentors(id) on delete cascade,
  participant_id uuid references public.program_participants(id) on delete cascade,
  role text not null check (role in ('mentor','mentee')),
  created_at timestamptz not null default now(),
  check ((role = 'mentor' and participant_id is null) or (role = 'mentee' and participant_id is not null))
);
create unique index if not exists program_membership_mentor_unique
on public.program_memberships(user_id, mentor_id) where role = 'mentor';
create unique index if not exists program_membership_mentee_unique
on public.program_memberships(user_id, participant_id) where role = 'mentee';

create table if not exists public.program_state (
  participant_id uuid primary key references public.program_participants(id) on delete cascade,
  data jsonb not null default '{"days":{},"foods":{},"workouts":{},"cardios":{},"recovery":{},"baseline":{},"mentorNotes":[]}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Preserve the initial Gessica participant and the existing access codes.
insert into public.program_mentors (id, display_name)
values ('d1c7f1d0-7e0a-4e3b-9b75-5a3d9a001001', 'Mentor Nível 2')
on conflict (id) do nothing;

insert into public.program_participants (id, mentor_id, display_name)
values ('a3b4b4a2-8e7f-4e18-9e6d-2c7d4b920261',
        'd1c7f1d0-7e0a-4e3b-9b75-5a3d9a001001', 'Gessica Marques')
on conflict (id) do nothing;

insert into public.program_invite_codes (code_hash, mentor_id, participant_id, role)
values
('9886fcecdc7e0cffdbff11ba6f193fbc627f060946fa372ba52b46c513d50b31',
 'd1c7f1d0-7e0a-4e3b-9b75-5a3d9a001001', null, 'mentor'),
('92c540212abd690c6713fe918a355c24281a1a045ef1ccde8a4b7e66f1d5b82e',
 'd1c7f1d0-7e0a-4e3b-9b75-5a3d9a001001', 'a3b4b4a2-8e7f-4e18-9e6d-2c7d4b920261', 'mentee')
on conflict (code_hash) do nothing;

insert into public.program_state (participant_id)
values ('a3b4b4a2-8e7f-4e18-9e6d-2c7d4b920261')
on conflict (participant_id) do nothing;

create or replace function public.join_program(p_code text)
returns jsonb language plpgsql security definer
set search_path = public, extensions, auth
as $fn$
declare v_invite public.program_invite_codes%rowtype;
begin
  if auth.uid() is null then raise exception 'Sessão não autenticada'; end if;
  select * into v_invite from public.program_invite_codes
  where code_hash = encode(digest(convert_to(trim(p_code), 'UTF8'), 'sha256'), 'hex')
    and active = true;
  if not found then raise exception 'Código de acesso inválido'; end if;

  if v_invite.role = 'mentor' then
    insert into public.program_memberships(user_id, mentor_id, participant_id, role)
    values(auth.uid(), v_invite.mentor_id, null, 'mentor')
    on conflict (user_id, mentor_id) where role = 'mentor'
    do update set created_at = now();
    return jsonb_build_object('role','mentor','mentor_id',v_invite.mentor_id,
      'participant_id',(select id from public.program_participants
        where mentor_id=v_invite.mentor_id and status='active'
        order by created_at limit 1));
  else
    if not exists(select 1 from public.program_participants
      where id=v_invite.participant_id and status='active') then
      raise exception 'Esta mentoria foi encerrada';
    end if;
    insert into public.program_memberships(user_id, mentor_id, participant_id, role)
    values(auth.uid(), v_invite.mentor_id, v_invite.participant_id, 'mentee')
    on conflict (user_id, participant_id) where role = 'mentee'
    do update set created_at = now();
    return jsonb_build_object('role','mentee','mentor_id',v_invite.mentor_id,
      'participant_id',v_invite.participant_id);
  end if;
end;
$fn$;

create or replace function public.is_program_member(p_participant_id uuid)
returns boolean language sql stable security definer
set search_path = public
as $fn$
  select exists (
    select 1 from public.program_memberships m
    where m.user_id = auth.uid()
      and (m.participant_id = p_participant_id
        or (m.role='mentor' and exists(
          select 1 from public.program_participants p
          where p.id=p_participant_id and p.mentor_id=m.mentor_id
        )))
  );
$fn$;

create or replace function public.list_mentees()
returns jsonb language plpgsql stable security definer
set search_path = public, auth
as $fn$
declare v_mentor uuid;
begin
  select mentor_id into v_mentor from public.program_memberships
  where user_id=auth.uid() and role='mentor' limit 1;
  if v_mentor is null then raise exception 'Acesso exclusivo do mentor'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
    'id',p.id,'name',p.display_name,'status',p.status,'created_at',p.created_at
  ) order by p.created_at desc) from public.program_participants p
  where p.mentor_id=v_mentor), '[]'::jsonb);
end;
$fn$;

create or replace function public.create_mentee(p_name text)
returns jsonb language plpgsql security definer
set search_path = public, extensions, auth
as $fn$
declare v_mentor uuid; v_participant uuid; v_code text;
begin
  select mentor_id into v_mentor from public.program_memberships
  where user_id=auth.uid() and role='mentor' limit 1;
  if v_mentor is null then raise exception 'Acesso exclusivo do mentor'; end if;
  if length(trim(coalesce(p_name,''))) < 2 then raise exception 'Informe o nome do mentorado'; end if;

  insert into public.program_participants(mentor_id,display_name)
  values(v_mentor,trim(p_name)) returning id into v_participant;
  insert into public.program_state(participant_id) values(v_participant);
  v_code := 'N2-' || upper(encode(gen_random_bytes(18),'hex'));
  insert into public.program_invite_codes(code_hash,mentor_id,participant_id,role)
  values(encode(digest(convert_to(v_code,'UTF8'),'sha256'),'hex'),v_mentor,v_participant,'mentee');
  return jsonb_build_object('participant_id',v_participant,'name',trim(p_name),'invite_code',v_code);
end;
$fn$;

create or replace function public.delete_mentee(p_participant_id uuid)
returns boolean language plpgsql security definer
set search_path = public, auth
as $fn$
declare v_mentor uuid;
begin
  select mentor_id into v_mentor from public.program_memberships
  where user_id=auth.uid() and role='mentor' limit 1;
  if v_mentor is null then raise exception 'Acesso exclusivo do mentor'; end if;
  delete from public.program_participants
  where id=p_participant_id and mentor_id=v_mentor;
  if not found then raise exception 'Mentorado não encontrado ou não pertence a este mentor'; end if;
  return true;
end;
$fn$;

alter table public.program_mentors enable row level security;
alter table public.program_participants enable row level security;
alter table public.program_invite_codes enable row level security;
alter table public.program_memberships enable row level security;
alter table public.program_state enable row level security;

revoke all on public.program_mentors, public.program_participants,
  public.program_invite_codes, public.program_memberships from anon, authenticated;
grant select, insert, update, delete on public.program_state to authenticated;

drop policy if exists state_read_member on public.program_state;
create policy state_read_member on public.program_state for select to authenticated
using (public.is_program_member(participant_id));
drop policy if exists state_insert_member on public.program_state;
create policy state_insert_member on public.program_state for insert to authenticated
with check (public.is_program_member(participant_id));
drop policy if exists state_update_member on public.program_state;
create policy state_update_member on public.program_state for update to authenticated
using (public.is_program_member(participant_id))
with check (public.is_program_member(participant_id));
drop policy if exists state_delete_member on public.program_state;
create policy state_delete_member on public.program_state for delete to authenticated
using (public.is_program_member(participant_id));

revoke all on function public.join_program(text) from public, anon;
revoke all on function public.list_mentees() from public, anon;
revoke all on function public.create_mentee(text) from public, anon;
revoke all on function public.delete_mentee(uuid) from public, anon;
revoke all on function public.is_program_member(uuid) from public, anon;
grant execute on function public.join_program(text) to authenticated;
grant execute on function public.list_mentees() to authenticated;
grant execute on function public.create_mentee(text) to authenticated;
grant execute on function public.delete_mentee(uuid) to authenticated;
grant execute on function public.is_program_member(uuid) to authenticated;
