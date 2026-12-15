-- Restrict the event-trigger helper to database administration and index
-- foreign-key columns flagged by Supabase's performance advisor.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

create index if not exists idx_program_invite_codes_mentor_id
  on public.program_invite_codes(mentor_id);
create index if not exists idx_program_invite_codes_participant_id
  on public.program_invite_codes(participant_id);
create index if not exists idx_program_memberships_mentor_id
  on public.program_memberships(mentor_id);
create index if not exists idx_program_memberships_participant_id
  on public.program_memberships(participant_id);
create index if not exists idx_program_participants_mentor_id
  on public.program_participants(mentor_id);
