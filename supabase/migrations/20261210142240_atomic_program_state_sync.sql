-- Atomic, RLS-respecting merge for the participant JSONB document.
-- Object keys merge recursively; arrays use multiset-union semantics so concurrent
-- appends are retained without duplicating the same payload beyond its max count.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.merge_program_jsonb(p_base jsonb, p_incoming jsonb)
returns jsonb
language plpgsql
immutable
security invoker
set search_path = ''
as $function$
declare
  v_result jsonb;
  v_item record;
begin
  if jsonb_typeof(p_base) = 'object' and jsonb_typeof(p_incoming) = 'object' then
    v_result := p_base;
    for v_item in select key, value from jsonb_each(p_incoming)
    loop
      if v_result ? v_item.key then
        v_result := jsonb_set(
          v_result,
          array[v_item.key],
          private.merge_program_jsonb(v_result -> v_item.key, v_item.value),
          true
        );
      else
        v_result := v_result || jsonb_build_object(v_item.key, v_item.value);
      end if;
    end loop;
    return v_result;
  elsif jsonb_typeof(p_base) = 'array' and jsonb_typeof(p_incoming) = 'array' then
    with base_items as (
      select value, ordinality as ord
      from jsonb_array_elements(p_base) with ordinality
    ),
    incoming_items as (
      select value, ordinality as ord
      from jsonb_array_elements(p_incoming) with ordinality
    ),
    base_counts as (
      select value, count(*) as item_count
      from base_items
      group by value
    ),
    incoming_ranked as (
      select value, ord,
        row_number() over (partition by value order by ord) as occurrence
      from incoming_items
    ),
    kept_items as (
      select value, ord, 0 as source_order from base_items
      union all
      select incoming_ranked.value, incoming_ranked.ord, 1 as source_order
      from incoming_ranked
      left join base_counts using (value)
      where incoming_ranked.occurrence > coalesce(base_counts.item_count, 0)
    )
    select coalesce(jsonb_agg(value order by source_order, ord), '[]'::jsonb)
      into v_result
    from kept_items;
    return v_result;
  else
    return p_incoming;
  end if;
end;
$function$;

revoke all on function private.merge_program_jsonb(jsonb, jsonb) from public, anon;
grant execute on function private.merge_program_jsonb(jsonb, jsonb) to authenticated;

create or replace function public.sync_program_state(
  p_participant_id uuid,
  p_data jsonb
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_data jsonb;
  v_updated_at timestamptz;
begin
  if p_participant_id is null or p_data is null or jsonb_typeof(p_data) <> 'object' then
    raise exception 'Participante e documento JSON válido são obrigatórios';
  end if;

  insert into public.program_state as current_state(participant_id, data, updated_at)
  values (p_participant_id, p_data, clock_timestamp())
  on conflict (participant_id) do update
    set data = private.merge_program_jsonb(current_state.data, excluded.data),
        updated_at = clock_timestamp()
  returning current_state.data, current_state.updated_at
    into v_data, v_updated_at;

  return jsonb_build_object('data', v_data, 'updated_at', v_updated_at);
end;
$function$;

revoke all on function public.sync_program_state(uuid, jsonb) from public, anon;
grant execute on function public.sync_program_state(uuid, jsonb) to authenticated;
