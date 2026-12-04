create or replace function public.create_routine_share(routine_id uuid, expected integer, include_week boolean)
returns text language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); row_data public.routine_changes; p jsonb; d jsonb; e jsonb; w jsonb;
  days jsonb:='[]'; entries jsonb; week jsonb:='[]'; custom jsonb:='[]'; ids uuid[]:='{}'; day_ids uuid[]:='{}';
  ref uuid; label text; x jsonb; target jsonb; k text; idx integer; snap jsonb; result text;
begin
  perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
  select * into row_data from public.routine_changes where owner=uid and entity=routine_id order by version desc limit 1;
  if not found and expected=0 then
    -- El plan inicial privado existe antes que su primera revisión del asistente.
    select jsonb_build_object('name',r.name,'description','',
      'days',(select jsonb_agg(jsonb_build_object('id',dy.id,'name',dy.name,'entries',
        (select jsonb_agg(to_jsonb(rx) order by rx.position) from public.routine_exercises rx
         where rx.day_id=dy.id and rx.user_id=uid)) order by dy.position)
        from public.routine_days dy where dy.routine_id=r.id and dy.user_id=uid),
      'week',(select coalesce(jsonb_agg(to_jsonb(ws) order by ws.weekday,ws.position),'[]'::jsonb)
        from public.weekly_plan ws where ws.user_id=uid))
    into p from public.routines r where r.id=routine_id and r.user_id=uid and r.template_key='basicfit-v1';
    if not found then raise exception 'Rutina no disponible'; end if;
  else
    if row_data.version is null or row_data.version is distinct from expected or row_data.value->>'kind'<>'program'
      or row_data.value->>'archived'<>'false' then raise exception 'Sincroniza la rutina antes de compartirla'; end if;
    p:=row_data.value->'program';
  end if;
  if octet_length(p::text)>524288 or jsonb_array_length(p->'days')>40 then raise exception 'Rutina demasiado grande'; end if;
  for d in select value from jsonb_array_elements(p->'days') loop
    day_ids:=array_append(day_ids,(d->>'id')::uuid);
    if jsonb_array_length(d->'entries')>100 then raise exception 'Demasiados ejercicios en la sesión'; end if;
    entries:='[]';
    for e in select value from jsonb_array_elements(d->'entries') loop
      ref:=(e->>'exercise_id')::uuid;
      select name into label from public.exercises where id=ref;
      if found then target:=jsonb_build_object('exercise_id',ref,'label',label);
      else
        idx:=array_position(ids,ref);
        if idx is null then
          select value->'exercise' into x from public.routine_changes where owner=uid and entity=ref and value->>'kind'='exercise' order by version desc limit 1;
          if x is null then raise exception 'Ejercicio personal no disponible'; end if;
          ids:=array_append(ids,ref); idx:=cardinality(ids);
          custom:=custom || jsonb_build_array(jsonb_build_object(
            'name',public.share_text(x->'name'),'muscles',public.share_text(x->'muscles'),'technique',public.share_text(x->'technique'),'weight_convention',public.share_text(x->'weight_convention'),
            'group',public.share_text(x#>'{catalog_details,muscle_group}'),'equipment',public.share_text(x#>'{catalog_details,equipment}'),
            'secondary',array(select public.share_text(item) from jsonb_array_elements(coalesce(x#>'{catalog_details,secondary_muscles}','[]')) item),
            'measure',public.share_text(x#>'{catalog_details,measure}')));
        end if;
        target:=jsonb_build_object('personal',idx,'label',custom->(idx-1)->>'name');
      end if;
      foreach k in array array['min_sets','max_sets','min_reps','max_reps','min_seconds','max_seconds','min_rest','max_rest','rir_min','rir_max','dropCount'] loop
        target:=target || jsonb_build_object(k,(e->>k)::int);
      end loop;
      entries:=entries || jsonb_build_array(target || jsonb_build_object('per_side',coalesce(public.share_text(e->'per_side'),'')));
    end loop;
    days:=days || jsonb_build_array(jsonb_build_object('name',public.share_text(d->'name'),'description',coalesce(public.share_text(d->'description'),''),'entries',entries));
  end loop;
  if include_week and jsonb_array_length(p->'week')>140 then raise exception 'Semana demasiado grande'; end if;
  if include_week then
    for w in select value from jsonb_array_elements(p->'week') loop
      week:=week || jsonb_build_array(jsonb_build_object('weekday',(w->>'weekday')::int,'position',(w->>'position')::int,
        'activity',w->>'activity','day',array_position(day_ids,(w->>'day_id')::uuid)));
    end loop;
  end if;
  snap:=jsonb_build_object('name',public.share_text(p->'name'),'description',coalesce(public.share_text(p->'description'),''),'days',days,'custom',custom,'week',week);
  if octet_length(snap::text)>262144 then raise exception 'Rutina demasiado grande'; end if;
  select token into result from public.routine_shares where owner=uid and routine=routine_id and revision=expected and with_week=include_week and revoked_at is null;
  if found then return result; end if;
  insert into public.routine_shares(owner,routine,revision,with_week,snapshot) values(uid,routine_id,expected,include_week,snap) returning token into result;
  return result;
end $$;
