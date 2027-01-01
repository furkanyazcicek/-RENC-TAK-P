-- migration_community_points.sql sonrasında uygulanır. Sıralama soru puanına göre devam eder.
create or replace function community_private.point_board(p_period text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=community_private.assert_member(false); cutoff timestamptz; result jsonb;
begin
  if p_period not in ('weekly','monthly') or p_period is null then raise exception 'Geçersiz dönem.' using errcode='22023'; end if;
  cutoff:=now()-case when p_period='weekly' then interval '7 days' else interval '30 days' end;
  with eligible as (
    select m.account_id,m.alias from community_private.members m left join community_private.social_profiles p on p.account_id=m.account_id
    where m.account_id=actor or (coalesce((select enabled from community_private.social_control where singleton),false) and p.discoverable and p.achievement_visibility='community' and community_private.social_active(m.account_id) and not community_private.blocked(actor,m.account_id))
  ), scores as (
    select e.account_id,e.alias,coalesce(sum(q.reward_points),0) as total,
      coalesce(sum(q.reward_points) filter(where q.rewarded_at>=cutoff),0) as points
    from eligible e left join community_private.solutions s on s.author_id=e.account_id
    left join community_private.questions q on q.rewarded_solution_id=s.id and (e.account_id=actor or (not s.anonymous and s.visibility='published' and q.visibility='published' and community_private.visible_question(q.id,actor)))
    group by e.account_id,e.alias
  ), ranked as (
    select *,rank() over(order by points desc) as rank from scores where points>0
  ), top_members as (
    select account_id,alias,points,total,rank from ranked order by rank,alias limit 100
  ), rows as (
    -- Yalnız sıralamada gösterilen profillerin izinli tecrübesi.
    -- Başkasının anonim katkıları profil özetine dahil edilmez.
    select top_members.*, case when account_id=actor then community_private.own_summary()->'xp'
      else community_private.social_profile(actor,account_id)->'stats'->'xp' end as xp
    from top_members
  ) select jsonb_build_object('leaders',coalesce((select jsonb_agg(jsonb_build_object('username',alias,'own',account_id=actor,'points',points,'total',total,'xp',xp,'rank',rank) order by rank,alias) from rows),'[]'),
    'own',(select jsonb_build_object('username',alias,'own',true,'points',points,'total',total,'xp',community_private.own_summary()->'xp','rank',rank) from ranked where account_id=actor)) into result;
  return result;
end $$;
