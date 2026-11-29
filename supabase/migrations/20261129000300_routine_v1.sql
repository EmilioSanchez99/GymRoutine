create table public.exercises (
  id uuid primary key, name text not null, muscles text not null, technique text not null,
  common_errors text not null, weight_convention text not null,
  source_page smallint not null, source_position smallint not null
);
insert into public.exercises values
  ('00000000-0000-4000-8000-000000000101', 'Press de pecho (máquina o barra)', 'Pectoral, tríceps y deltoides anterior.', 'Mantén los omóplatos estables y los pies apoyados. Baja controlado y empuja sin rebotar.', 'Evita abrir los codos a 90° o levantar los hombros.', 'variant', 6, 1),
  ('00000000-0000-4000-8000-000000000102', 'Prensa de piernas', 'Cuádriceps y glúteos.', 'Apoya la espalda, baja hasta donde controles la pelvis y empuja con todo el pie.', 'No bloquees bruscamente las rodillas ni despegues la cadera.', 'machine', 6, 2),
  ('00000000-0000-4000-8000-000000000103', 'Press inclinado con mancuernas', 'Pectoral superior, tríceps y hombro anterior.', 'Ajusta el banco a 20–35°. Baja las mancuernas junto al pecho y sube con control.', 'Evita inclinar demasiado el banco o golpear las mancuernas.', 'per_dumbbell', 6, 3),
  ('00000000-0000-4000-8000-000000000104', 'Press militar en máquina', 'Deltoides anterior/lateral y tríceps.', 'Siéntate erguido, alinea agarres a altura de hombros y empuja hacia arriba.', 'No hiperextiendas la zona lumbar ni encogas los hombros.', 'machine', 6, 4),
  ('00000000-0000-4000-8000-000000000105', 'Extensión de cuádriceps', 'Cuádriceps.', 'Alinea la rodilla con el eje de la máquina y extiende sin impulso.', 'Evita despegar la cadera del asiento o dar tirones.', 'machine', 7, 5),
  ('00000000-0000-4000-8000-000000000106', 'Elevaciones laterales', 'Deltoides lateral.', 'Eleva los brazos en un plano ligeramente adelantado y baja despacio.', 'No balancees el tronco ni subas con el trapecio.', 'variant', 7, 6),
  ('00000000-0000-4000-8000-000000000107', 'Tríceps en polea', 'Tríceps.', 'Mantén los codos cerca del cuerpo y extiende los antebrazos sin mover el hombro.', 'Evita inclinarte demasiado o separar los codos.', 'machine', 7, 7),
  ('00000000-0000-4000-8000-000000000201', 'Sentadilla búlgara', 'Cuádriceps, glúteos y estabilidad.', 'Apoya el empeine trasero en un banco, desciende en vertical y empuja con la pierna delantera.', 'Evita perder el equilibrio o hacer rebotar la rodilla.', 'variant', 8, 1),
  ('00000000-0000-4000-8000-000000000202', 'Peso muerto rumano (mancuernas)', 'Isquiotibiales, glúteos y erectores espinales.', 'Flexiona ligeramente las rodillas y lleva la cadera atrás manteniendo mancuernas cerca de las piernas.', 'No redondees la espalda ni bajes más allá de tu movilidad.', 'per_dumbbell', 8, 2),
  ('00000000-0000-4000-8000-000000000203', 'Curl femoral en máquina', 'Isquiotibiales.', 'Ajusta el apoyo y flexiona las rodillas con ritmo controlado.', 'Evita elevar la cadera o mover la carga a tirones.', 'machine', 8, 3),
  ('00000000-0000-4000-8000-000000000204', 'Hip thrust en máquina', 'Glúteo mayor.', 'Empuja a través de los talones, eleva la pelvis y termina con el tronco alineado.', 'No arquees en exceso las lumbares al terminar.', 'machine', 8, 4),
  ('00000000-0000-4000-8000-000000000205', 'Elevaciones de gemelos', 'Gemelos y sóleo.', 'Desciende los talones con amplitud cómoda y eleva los pies sobre las puntas.', 'Evita rebotes rápidos o flexionar las rodillas para ayudarte.', 'variant', 9, 5),
  ('00000000-0000-4000-8000-000000000206', 'Crunch abdominal en polea', 'Recto abdominal.', 'Arrodíllate frente a la polea y acerca las costillas a la pelvis flexionando el tronco.', 'No conviertas el ejercicio en un tirón de brazos.', 'machine', 9, 6),
  ('00000000-0000-4000-8000-000000000207', 'Plancha lateral', 'Oblicuos y estabilidad lateral.', 'Apoya antebrazo y pies, eleva la cadera y mantén hombros, pelvis y tobillos alineados.', 'Evita hundir la cadera o girar el tronco.', 'bodyweight', 9, 7),
  ('00000000-0000-4000-8000-000000000301', 'Press de pecho en máquina', 'Pectoral y tríceps.', 'Ajusta asiento y agarres para empujar desde la altura media del pecho; controla el regreso.', 'No despegues la espalda ni hagas movimientos bruscos.', 'machine', 10, 1),
  ('00000000-0000-4000-8000-000000000302', 'Remo con apoyo de pecho', 'Romboides, dorsal, trapecio medio y bíceps.', 'Mantén el pecho en el apoyo y tira llevando los codos hacia atrás sin elevar hombros.', 'Evita separar el pecho del banco o tirar con la zona lumbar.', 'variant', 10, 2),
  ('00000000-0000-4000-8000-000000000303', 'Elevaciones laterales en polea', 'Deltoides lateral.', 'Con la polea baja, eleva el brazo hasta la altura de los hombros y baja lentamente.', 'Evita impulsarte con las piernas y subir el hombro.', 'machine', 10, 3),
  ('00000000-0000-4000-8000-000000000304', 'Pájaros (reverse pec deck)', 'Deltoides posterior, romboides y trapecio medio.', 'Con el pecho pegado al respaldo, abre los brazos sin doblar mucho los codos.', 'No arquees el tronco ni uses impulso.', 'machine', 10, 4),
  ('00000000-0000-4000-8000-000000000305', 'Press de hombros ligero', 'Deltoides y tríceps.', 'Empuja con amplitud cómoda y carga moderada; deja margen para la escalada.', 'No fuerces una amplitud dolorosa ni arquees la espalda.', 'variant', 10, 5),
  ('00000000-0000-4000-8000-000000000306', 'Tríceps sobre la cabeza (polea)', 'Tríceps, con énfasis en cabeza larga.', 'Desde posición estable y codos elevados, extiende los brazos manteniendo control del cable.', 'Evita separar excesivamente los codos o inclinar la espalda.', 'machine', 11, 6),
  ('00000000-0000-4000-8000-000000000307', 'Curl de bíceps (mancuernas)', 'Bíceps y braquial.', 'Eleva las mancuernas sin mover el tronco, con muñecas neutras y descenso lento.', 'No balancees el cuerpo; omítelo si los codos están cargados.', 'per_dumbbell', 11, 7),
  ('00000000-0000-4000-8000-000000000308', 'Rotación externa en polea', 'Manguito rotador, sobre todo infraespinoso.', 'Fija el codo junto al costado y gira el antebrazo hacia fuera con poca carga.', 'Evita girar el torso para mover más peso.', 'machine', 11, 8),
  ('00000000-0000-4000-8000-000000000309', 'Elevaciones de rodillas / crunch inverso', 'Recto abdominal y flexores de cadera.', 'Lleva rodillas hacia el torso y bascula ligeramente la pelvis, sin balancearte.', 'No hagas el movimiento solo con la inercia de las piernas.', 'bodyweight', 11, 9);

create table public.routines (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade,
  name text not null, template_key text not null, unique(user_id, template_key), unique(user_id,id)
);
create table public.routine_days (
  id uuid primary key default gen_random_uuid(), user_id uuid not null, routine_id uuid not null,
  position integer not null check(position > 0), name text not null, unique(user_id,id),
  foreign key(user_id,routine_id) references public.routines(user_id,id) on delete cascade,
  unique(routine_id,position)
);
create table public.routine_exercises (
  id uuid primary key default gen_random_uuid(), user_id uuid not null, day_id uuid not null,
  exercise_id uuid not null references public.exercises, position integer not null check(position > 0),
  min_sets integer not null, max_sets integer not null,
  min_reps integer, max_reps integer, min_seconds integer, max_seconds integer,
  min_rest integer not null, max_rest integer not null, per_side text not null,
  rir_min integer not null default 1, rir_max integer not null default 3,
  check (min_sets > 0 and max_sets >= min_sets and min_rest >= 0 and max_rest >= min_rest),
  check ((min_reps is not null and max_reps is not null and min_reps > 0 and max_reps >= min_reps and min_seconds is null and max_seconds is null)
    or (min_seconds is not null and max_seconds is not null and min_seconds > 0 and max_seconds >= min_seconds and min_reps is null and max_reps is null)),
  check (per_side in ('','lado','brazo','pierna')), check (rir_min >= 0 and rir_max >= rir_min),
  foreign key(user_id,day_id) references public.routine_days(user_id,id) on delete cascade,
  unique(day_id,position)
);
create table public.weekly_plan (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade,
  weekday smallint not null check(weekday between 1 and 7), position smallint not null check(position > 0),
  activity text not null check(activity in ('gym','climbing','rest')), detail text not null,
  day_id uuid, check ((activity = 'gym') = (day_id is not null)),
  foreign key(user_id,day_id) references public.routine_days(user_id,id) on delete cascade,
  unique(user_id,weekday,position)
);

alter table public.exercises enable row level security;
create policy read_catalog on public.exercises for select to authenticated using (true);
revoke all on public.exercises from public, anon, authenticated;
grant select on public.exercises to authenticated;
do $$
declare t text;
begin
  foreach t in array array['routines','routine_days','routine_exercises','weekly_plan'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy own_plan on public.%I for select to authenticated using (user_id = (select auth.uid()))', t);
  end loop;
end $$;

create function public.seed_routine_v1(owner_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare routine uuid;
begin
  insert into public.routines(user_id,name,template_key) values(owner_id,'Gimnasio + escalada','basicfit-v1')
    on conflict(user_id,template_key) do nothing returning id into routine;
  if routine is null then return; end if;
  insert into public.routine_days(user_id,routine_id,position,name) values
    (owner_id,routine,1,'Empuje + cuádriceps'), (owner_id,routine,2,'Pierna completa + core'),
    (owner_id,routine,3,'Torso + compensatorios');
  insert into public.routine_exercises(user_id,day_id,exercise_id,position,min_sets,max_sets,min_reps,max_reps,min_seconds,max_seconds,min_rest,max_rest,per_side)
  select owner_id,d.id,v.exercise,v.pos,v.s1,v.s2,v.r1,v.r2,v.t1,v.t2,v.rest1,v.rest2,v.side
    from (values
      (1, 1, '00000000-0000-4000-8000-000000000101'::uuid, 3, 3, 6, 10, null, null, 120, 180, ''),
      (1, 2, '00000000-0000-4000-8000-000000000102'::uuid, 3, 3, 8, 12, null, null, 120, 180, ''),
      (1, 3, '00000000-0000-4000-8000-000000000103'::uuid, 2, 2, 8, 12, null, null, 120, 120, ''),
      (1, 4, '00000000-0000-4000-8000-000000000104'::uuid, 2, 2, 8, 12, null, null, 120, 120, ''),
      (1, 5, '00000000-0000-4000-8000-000000000105'::uuid, 2, 2, 10, 15, null, null, 90, 90, ''),
      (1, 6, '00000000-0000-4000-8000-000000000106'::uuid, 2, 2, 12, 20, null, null, 60, 90, ''),
      (1, 7, '00000000-0000-4000-8000-000000000107'::uuid, 2, 2, 10, 15, null, null, 60, 90, ''),
      (2, 1, '00000000-0000-4000-8000-000000000201'::uuid, 3, 3, 8, 12, null, null, 120, 120, 'pierna'),
      (2, 2, '00000000-0000-4000-8000-000000000202'::uuid, 2, 2, 8, 10, null, null, 120, 120, ''),
      (2, 3, '00000000-0000-4000-8000-000000000203'::uuid, 3, 3, 10, 15, null, null, 90, 90, ''),
      (2, 4, '00000000-0000-4000-8000-000000000204'::uuid, 2, 2, 8, 12, null, null, 120, 120, ''),
      (2, 5, '00000000-0000-4000-8000-000000000205'::uuid, 3, 3, 12, 20, null, null, 60, 90, ''),
      (2, 6, '00000000-0000-4000-8000-000000000206'::uuid, 3, 3, 10, 15, null, null, 60, 90, ''),
      (2, 7, '00000000-0000-4000-8000-000000000207'::uuid, 2, 2, null, null, 30, 45, 60, 60, 'lado'),
      (3, 1, '00000000-0000-4000-8000-000000000301'::uuid, 3, 3, 8, 12, null, null, 120, 120, ''),
      (3, 2, '00000000-0000-4000-8000-000000000302'::uuid, 2, 2, 10, 12, null, null, 120, 120, ''),
      (3, 3, '00000000-0000-4000-8000-000000000303'::uuid, 2, 2, 12, 20, null, null, 60, 90, ''),
      (3, 4, '00000000-0000-4000-8000-000000000304'::uuid, 2, 2, 12, 20, null, null, 90, 90, ''),
      (3, 5, '00000000-0000-4000-8000-000000000305'::uuid, 2, 2, 10, 12, null, null, 120, 120, ''),
      (3, 6, '00000000-0000-4000-8000-000000000306'::uuid, 2, 2, 10, 15, null, null, 90, 90, ''),
      (3, 7, '00000000-0000-4000-8000-000000000307'::uuid, 1, 2, 10, 15, null, null, 90, 90, ''),
      (3, 8, '00000000-0000-4000-8000-000000000308'::uuid, 2, 2, 12, 15, null, null, 60, 60, 'brazo'),
      (3, 9, '00000000-0000-4000-8000-000000000309'::uuid, 2, 2, 10, 15, null, null, 60, 60, '')
    ) as v(day_no,pos,exercise,s1,s2,r1,r2,t1,t2,rest1,rest2,side)
    join public.routine_days d on d.routine_id = routine and d.position = v.day_no;
  insert into public.weekly_plan(user_id,weekday,position,activity,detail,day_id)
  select owner_id,v.weekday,v.pos,v.activity,v.detail,d.id from (values
    (1,1,'gym','',1),(1,2,'climbing','Técnica suave',null),(2,1,'climbing','Intensa',null),
    (3,1,'gym','',2),(4,1,'climbing','Intensa',null),(5,1,'gym','',3),
    (6,1,'climbing','Moderada',null),(7,1,'rest','',null)
  ) as v(weekday,pos,activity,detail,day_no)
  left join public.routine_days d on d.routine_id = routine and d.position = v.day_no;
end $$;
revoke all on function public.seed_routine_v1(uuid) from public, anon, authenticated;

create function public.initialize_routine_v1() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.seed_routine_v1(new.user_id);
  return new;
end $$;
revoke all on function public.initialize_routine_v1() from public, anon, authenticated;
create trigger initialize_routine_v1 after insert on public.user_profiles
for each row execute function public.initialize_routine_v1();
select public.seed_routine_v1(user_id) from public.user_profiles;
