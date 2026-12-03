-- Las ediciones del plan 1.0 participan en el mismo control de versiones que el asistente.
create function public.capture_legacy_plan_change() returns trigger
language plpgsql security definer set search_path='' as $$
declare
  routine public.routines; head public.routine_changes; body jsonb; p jsonb;
  d jsonb; e jsonb; slot jsonb; i integer; j integer; a integer; b integer;
  path_a text[]; path_b text[]; expected jsonb:=new.change->'expected'; n bigint;
begin
  if new.owner is distinct from auth.uid() then raise exception 'Propietario incorrecto'; end if;
  select * into strict routine from public.routines where user_id=new.owner and template_key='basicfit-v1';
  perform pg_advisory_xact_lock(hashtextextended(new.owner::text,0));
  select * into head from public.routine_changes where owner=new.owner and entity=routine.id order by version desc limit 1;
  if not found or head.value->'inherited'='true'::jsonb then
    select jsonb_build_object('id',routine.id,'name',routine.name,'description','','goal','',
      'days',(select jsonb_agg(to_jsonb(dy)||jsonb_build_object('entries',(
        select jsonb_agg(to_jsonb(rx) order by rx.position) from public.routine_exercises rx where rx.user_id=new.owner and rx.day_id=dy.id
      )) order by dy.position) from public.routine_days dy where dy.user_id=new.owner and dy.routine_id=routine.id),
      'week',(select jsonb_agg(to_jsonb(w) order by weekday,position) from public.weekly_plan w where w.user_id=new.owner)) into p;
    body:=jsonb_build_object('kind','program','program',p,'archived',false,'inherited',true);
  else
    body:=head.value; p:=body->'program';
    if body->'archived'='true'::jsonb then raise exception 'Rutina archivada' using errcode='40001'; end if;
    if new.change->>'kind'='weekday' then
      for slot,i in select value,(ordinality-1)::int from jsonb_array_elements(p->'week') with ordinality loop
        if slot->>'id'=new.change->>'id' then
          if expected<>jsonb_build_array(slot->'weekday') then raise exception 'Semana modificada' using errcode='40001'; end if;
          path_a:=array['week',i::text,'weekday'];
          p:=jsonb_set(p,path_a,new.change->'value');exit;
        end if;
      end loop;
    else
      for d,i in select value,(ordinality-1)::int from jsonb_array_elements(p->'days') with ordinality loop
        for e,j in select value,(ordinality-1)::int from jsonb_array_elements(d->'entries') with ordinality loop
          if e->>'id'=new.change->>'id' then
            path_a:=array['days',i::text,'entries',j::text];a:=j+1;
            if new.change->>'kind'='sets' then
              if expected<>jsonb_build_array(e->'min_sets',e->'max_sets') then raise exception 'Objetivo modificado' using errcode='40001'; end if;
              p:=jsonb_set(p,path_a,e||jsonb_build_object('min_sets',new.change->'value','max_sets',new.change->'value'));
            end if;
          elsif e->>'id'=new.change->>'other' then
            path_b:=array['days',i::text,'entries',j::text];b:=j+1;
          end if;
        end loop;
      end loop;
      if new.change->>'kind'='swap' then
        if path_b is null or path_a[2] is distinct from path_b[2] or expected<>jsonb_build_array(a,b) then raise exception 'Orden modificado' using errcode='40001'; end if;
        e:=p#>path_a;
        p:=jsonb_set(p,path_a,(p#>path_b)||jsonb_build_object('position',a));
        p:=jsonb_set(p,path_b,e||jsonb_build_object('position',b));
      end if;
    end if;
    if path_a is null then raise exception 'Referencia modificada' using errcode='40001'; end if;
    body:=jsonb_set(body,'{program}',p);
  end if;
  select coalesce(max(seq),0)+1 into n from public.routine_changes where owner=new.owner;
  insert into public.routine_changes values(new.owner,n,routine.id,new.id,coalesce(head.version,0)+1,body);
  return new;
end $$;
revoke all on function public.capture_legacy_plan_change() from public,anon,authenticated;
create trigger legacy_plan_to_program after insert on public.plan_edits
for each row execute function public.capture_legacy_plan_change();
