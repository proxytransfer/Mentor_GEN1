-- Session recovery and role isolation for Mentor_GEN1.
-- Non-destructive: replaces only join_program; existing memberships and participant data remain intact.
create or replace function public.join_program(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, auth
as $fn$
declare
  v_invite public.program_invite_codes%rowtype;
  v_display_name text;
begin
  if auth.uid() is null then raise exception 'Sessão não autenticada'; end if;
  select * into v_invite from public.program_invite_codes
  where code_hash = encode(digest(convert_to(trim(p_code), 'UTF8'), 'sha256'), 'hex')
    and active = true;
  if not found then raise exception 'Código de acesso inválido'; end if;

  if v_invite.role = 'mentor' then
    if exists (select 1 from public.program_memberships where user_id=auth.uid() and role='mentee') then
      raise exception 'Esta sessão já está vinculada como mentorada. Use uma sessão separada para conectar o mentor.';
    end if;
    select display_name into v_display_name from public.program_mentors where id=v_invite.mentor_id;
    insert into public.program_memberships(user_id,mentor_id,participant_id,role)
    values(auth.uid(),v_invite.mentor_id,null,'mentor')
    on conflict (user_id,mentor_id) where role='mentor' do update set created_at=now();
    return jsonb_build_object(
      'role','mentor','mentor_id',v_invite.mentor_id,
      'participant_id',(select id from public.program_participants where mentor_id=v_invite.mentor_id and status='active' order by created_at limit 1),
      'name',v_display_name
    );
  end if;

  if exists (select 1 from public.program_memberships where user_id=auth.uid() and role='mentor') then
    raise exception 'Esta sessão já está conectada como mentor. Use outro navegador/perfil ou encerre a sessão do mentor antes de conectar a mentorada.';
  end if;
  if not exists (select 1 from public.program_participants where id=v_invite.participant_id and status='active') then
    raise exception 'Esta mentoria foi encerrada';
  end if;
  select display_name into v_display_name from public.program_participants where id=v_invite.participant_id;
  insert into public.program_memberships(user_id,mentor_id,participant_id,role)
  values(auth.uid(),v_invite.mentor_id,v_invite.participant_id,'mentee')
  on conflict (user_id,participant_id) where role='mentee' do update set created_at=now();
  return jsonb_build_object('role','mentee','mentor_id',v_invite.mentor_id,'participant_id',v_invite.participant_id,'name',v_display_name);
end;
$fn$;
