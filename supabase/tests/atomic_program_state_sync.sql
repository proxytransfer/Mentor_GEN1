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
