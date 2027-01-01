-- Konu seçilmemişse context: önekiyle düzey filtrelemesini sayfalamadan önce uygula.
do $migration$
declare
  definition text := pg_get_functiondef('community_private.feed(text,text,smallint,text,text,text,timestamptz,uuid,integer)'::regprocedure);
  previous text := '(p_topic is null or t.id=p_topic)';
  updated text := '(p_topic is null or t.id=p_topic or p_topic = ''context:'' || t.context)';
begin
  if strpos(definition, updated) > 0 then return; end if;
  if strpos(definition, previous) = 0 then raise exception 'Beklenmeyen soru akışı sürümü'; end if;
  execute replace(definition, previous, updated);
end $migration$;
