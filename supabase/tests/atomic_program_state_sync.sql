-- Run against a database where the atomic sync migration is installed.
-- Pure JSONB tests; no participant rows or production records are modified.
do $test$
declare
  merged jsonb;
  base_data jsonb := '{"foods":{"2026-12-10":[{"id":"a"},{"id":"a"}]},"days":{"2026-12-10":{"walk":true}}}'::jsonb;
  incoming_data jsonb := '{"foods":{"2026-12-10":[{"id":"a"},{"id":"b"}]},"days":{"2026-12-11":{"nutrition":true}},"settings":{"walkGoal":5}}'::jsonb;
begin
  merged := private.merge_program_jsonb(base_data, incoming_data);

  if merged->'foods'->'2026-12-10' <> '[{"id":"a"},{"id":"a"},{"id":"b"}]'::jsonb then
    raise exception 'Array multiset merge failed: %', merged->'foods'->'2026-12-10';
  end if;

  if merged->'days'->'2026-12-10'->>'walk' <> 'true'
     or merged->'days'->'2026-12-11'->>'nutrition' <> 'true' then
    raise exception 'Nested object merge failed: %', merged->'days';
  end if;

  if merged->'settings'->>'walkGoal' <> '5' then
    raise exception 'New object key was not retained';
  end if;
end;
$test$;

-- Three-way merge preserves remote changes to unchanged local fields.
do $delta_test$
declare
  base_data jsonb := '{"days":{"2026-12-10":{"weight":"93","notes":"base"}},"foods":{"d":[{"id":"a"},{"id":"a"}]}}'::jsonb;
  remote_data jsonb := '{"days":{"2026-12-10":{"weight":"92","notes":"base","cardio":true}},"foods":{"d":[{"id":"a"},{"id":"a"},{"id":"b"}]},"remoteOnly":true}'::jsonb;
  local_data jsonb := '{"days":{"2026-12-10":{"weight":"93","notes":"local edit"}},"foods":{"d":[{"id":"a"},{"id":"a"},{"id":"c"}]},"localOnly":true}'::jsonb;
  merged jsonb;
begin
  merged := private.merge_program_jsonb_delta(remote_data,base_data,local_data);
  if merged->'days'->'2026-12-10'->>'weight' <> '92' then
    raise exception 'Stale local value overwrote a remote edit';
  end if;
  if merged->'days'->'2026-12-10'->>'notes' <> 'local edit'
     or merged->'days'->'2026-12-10'->>'cardio' <> 'true' then
    raise exception 'Three-way nested merge lost an independent field';
  end if;
  if merged->'foods'->'d' <> '[{"id":"a"},{"id":"a"},{"id":"b"},{"id":"c"}]'::jsonb then
    raise exception 'Three-way array merge failed';
  end if;
  if merged->>'remoteOnly' <> 'true' or merged->>'localOnly' <> 'true' then
    raise exception 'Three-way top-level merge failed';
  end if;
end;
$delta_test$;
