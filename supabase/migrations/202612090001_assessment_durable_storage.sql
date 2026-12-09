-- Durable, independently recoverable initial food assessment.
create table if not exists public.program_assessments (
  participant_id uuid primary key references public.program_participants(id) on delete cascade,
  assessment jsonb not null,
  saved_at timestamptz not null,
  updated_at timestamptz not null default now()
);

alter table public.program_assessments enable row level security;

revoke all on public.program_assessments from anon;
grant select, insert, update on public.program_assessments to authenticated;

drop policy if exists assessment_read_member on public.program_assessments;
create policy assessment_read_member
on public.program_assessments for select to authenticated
using (public.is_program_member(participant_id));

drop policy if exists assessment_insert_member on public.program_assessments;
create policy assessment_insert_member
on public.program_assessments for insert to authenticated
with check (public.is_program_member(participant_id));

drop policy if exists assessment_update_member on public.program_assessments;
create policy assessment_update_member
on public.program_assessments for update to authenticated
using (public.is_program_member(participant_id))
with check (public.is_program_member(participant_id));

comment on table public.program_assessments is
'Durable, separately persisted initial food assessment for each mentee. Access is restricted to the linked mentee and mentor through program memberships.';
