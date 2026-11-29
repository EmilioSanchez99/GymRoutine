-- Tras el cambio de nombre de la función interna, el parámetro posicional
-- mantiene inequívoca la comparación con el contenido del recibo.
do $$
begin
  execute replace(pg_get_functiondef('public.apply_plan_edit(uuid,jsonb)'::regprocedure),
    'p.change=edit_plan.change','p.change=$2');
end $$;
