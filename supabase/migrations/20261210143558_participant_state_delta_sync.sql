-- Three-way JSONB sync RPC. Only values changed locally since the last
-- confirmed checkpoint are applied to the current remote document.
create or replace function private.merge_program_jsonb_delta(
  p_remote jsonb,
  p_base jsonb,
  p_local jsonb
)
returns jsonb
language plpgsql
immutable
security invoker
set search_path = ''
as $function$
declare
  v_result jsonb;
  v_key text;
  v_additions jsonb;
begin
  if jsonb_typeof(p_base) = 'object' and jsonb_typeof(p_local) = 'object' then
    v_result := case when jsonb_typeof(p_remote) = 'object' then p_remote else '{}'::jsonb end;
    for v_key in
      select key from jsonb_object_keys(p_base) as base_keys(key)
      union
      select key from jsonb_object_keys(p_local) as local_keys(key)
    loop
      if p_local ? v_key then
        if p_base ? v_key then
          if (p_local -> v_key) is distinct from (p_base -> v_key) then
            v_result := jsonb_set(
              v_result, array[v_key],
              private.merge_program_jsonb_delta(v_result -> v_key,p_base -> v_key,p_local -> v_key),
              true
            );
          end if;
        elsif v_result ? v_key then
          v_result := jsonb_set(
            v_result,array[v_key],
            private.merge_program_jsonb(v_result -> v_key,p_local -> v_key),true
          );
        else
          v_result := v_result || jsonb_build_object(v_key,p_local -> v_key);
        end if;
      elsif p_base ? v_key then
        v_result := v_result - v_key;
      end if;
    end loop;
    return v_result;
  elsif jsonb_typeof(p_base) = 'array' and jsonb_typeof(p_local) = 'array' then
    with base_items as (
      select value from jsonb_array_elements(p_base)
    ),
    local_items as (
      select value, ordinality as ord
      from jsonb_array_elements(p_local) with ordinality
    ),
    base_counts as (
      select value,count(*) as item_count from base_items group by value
    ),
    local_ranked as (
      select value,ord,row_number() over(partition by value order by ord) as occurrence
      from local_items
    )
    select coalesce(jsonb_agg(local_ranked.value order by local_ranked.ord),'[]'::jsonb)
      into v_additions
    from local_ranked
    left join base_counts using(value)
    where local_ranked.occurrence>coalesce(base_counts.item_count,0);
    return private.merge_program_jsonb(
      case when jsonb_typeof(p_remote)='array' then p_remote else '[]'::jsonb end,
      coalesce(v_additions,'[]'::jsonb)
    );
  else
    if p_base is distinct from p_local then return p_local; end if;
    return p_remote;
  end if;
end;
$function$;
revoke all on function private.merge_program_jsonb_delta(jsonb,jsonb,jsonb) from public,anon;
grant execute on function private.merge_program_jsonb_delta(jsonb,jsonb,jsonb) to authenticated;

create or replace function public.sync_program_state_delta(
  p_participant_id uuid,p_data jsonb,p_base_data jsonb
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $function$
declare v_data jsonb; v_updated_at timestamptz;
begin
  if p_participant_id is null or p_data is null or jsonb_typeof(p_data)<>'object'
     or p_base_data is null or jsonb_typeof(p_base_data)<>'object' then
    raise exception 'Participante, estado local e checkpoint JSON válidos são obrigatórios';
  end if;
  insert into public.program_state as current_state(participant_id,data,updated_at)
  values(p_participant_id,p_data,clock_timestamp())
  on conflict(participant_id) do update
    set data=private.merge_program_jsonb_delta(current_state.data,p_base_data,excluded.data),
        updated_at=clock_timestamp()
  returning current_state.data,current_state.updated_at into v_data,v_updated_at;
  return jsonb_build_object('data',v_data,'updated_at',v_updated_at);
end;
$function$;
revoke all on function public.sync_program_state_delta(uuid,jsonb,jsonb) from public,anon;
grant execute on function public.sync_program_state_delta(uuid,jsonb,jsonb) to authenticated;
