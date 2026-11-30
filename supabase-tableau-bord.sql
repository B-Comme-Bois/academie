-- Tableau de bord de l'administrateur : chiffres clés, activité par semaine, agences, questions ratées, collègues à relancer.
-- Exécuté le 30 nov. 2026. Peut être relancé sans risque.

-- Date de la dernière relance envoyée à chaque collègue (une relance par semaine au plus)
alter table public.acces add column if not exists relance timestamptz;

create or replace function public.admin_tableau_bord(p_jours integer default 30) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare d0 timestamptz; d1 timestamptz; r jsonb;
begin
  if not public.est_admin() then raise exception 'Accès réservé à l''administrateur'; end if;
  if p_jours is null or p_jours <= 0 or p_jours > 3650 then p_jours := 3650; end if;
  d0 := now() - make_interval(days => p_jours);
  d1 := now() - make_interval(days => 2 * p_jours);
  with valides as (
    select j.id, j.prenom, j.nom, j.agence, j.total, j.certifie, a.relance
    from public.joueurs j join public.acces a on a.joueur = j.id and a.statut = 'valide'
  ), derniere as (
    select joueur, max(cree) as d from public.reponses group by joueur
  )
  select jsonb_build_object(
    'jours', p_jours,
    'comptes', (select count(*) from valides),
    'actifs', (select count(distinct joueur) from public.reponses where cree >= d0),
    'actifs_avant', (select count(distinct joueur) from public.reponses where cree >= d1 and cree < d0),
    'reponses', (select count(*) from public.reponses where cree >= d0),
    'reponses_avant', (select count(*) from public.reponses where cree >= d1 and cree < d0),
    'bonnes', (select count(*) from public.reponses where cree >= d0 and correct),
    'bonnes_avant', (select count(*) from public.reponses where cree >= d1 and cree < d0 and correct),
    'certifies', (select count(*) from valides where certifie),
    'semaines', (select coalesce(jsonb_agg(jsonb_build_object('s', to_char(s, 'IW'), 'n', n) order by s), '[]'::jsonb) from (
        select date_trunc('week', g) as s,
          (select count(distinct r.joueur) from public.reponses r where r.cree >= date_trunc('week', g) and r.cree < date_trunc('week', g) + interval '7 days') as n
        from generate_series(now() - interval '7 weeks', now(), interval '1 week') g) x),
    'agences', (select coalesce(jsonb_agg(jsonb_build_object('agence', a, 'comptes', c, 'actifs', ac, 'pts', pts, 'certifies', ce) order by a), '[]'::jsonb) from (
        select v.agence as a, count(*) as c,
          count(*) filter (where exists (select 1 from public.reponses r where r.joueur = v.id and r.cree >= d0)) as ac,
          coalesce(round(avg(v.total)), 0)::int as pts, count(*) filter (where v.certifie) as ce
        from valides v where v.agence <> '' group by v.agence) y),
    'ratees', (select coalesce(jsonb_agg(jsonb_build_object('question', question, 'famille', famille, 'total', t, 'taux', taux) order by taux, t desc), '[]'::jsonb) from (
        select question, famille, count(*) as t, round(100.0 * count(*) filter (where correct) / count(*))::int as taux
        from public.reponses where cree >= d0 group by question, famille having count(*) >= 3
        order by 4, 3 desc limit 6) z),
    'inactifs', (select coalesce(jsonb_agg(jsonb_build_object('id', v.id, 'prenom', v.prenom, 'nom', v.nom, 'agence', v.agence, 'derniere', d.d, 'relance', v.relance) order by d.d nulls first), '[]'::jsonb)
        from valides v left join derniere d on d.joueur = v.id
        where coalesce(v.prenom, '') not in ('', 'Anonyme') and v.id <> (select auth.uid()) and (d.d is null or d.d < now() - interval '14 days'))
  ) into r;
  return r;
end $$;
revoke all on function public.admin_tableau_bord(integer) from public, anon;
grant execute on function public.admin_tableau_bord(integer) to authenticated;

-- Relance par e-mail des collègues inactifs (une fois par semaine au plus pour chacun)
create or replace function public.admin_relancer(cibles uuid[]) returns integer
language plpgsql security definer set search_path = '' as $$
declare v record; n integer := 0;
begin
  if not public.est_admin() then raise exception 'Accès réservé à l''administrateur'; end if;
  if cibles is null or array_length(cibles, 1) is null then return 0; end if;
  if array_length(cibles, 1) > 100 then raise exception 'Trop de destinataires d''un coup'; end if;
  for v in
    select a.joueur, a.email, j.prenom from public.acces a join public.joueurs j on j.id = a.joueur
    where a.joueur = any(cibles) and a.statut = 'valide' and a.email <> ''
      and (a.relance is null or a.relance < now() - interval '7 days')
  loop
    perform public.envoyer_email(jsonb_build_array(jsonb_build_object('email', v.email)),
      'Bosco s’ennuie sans toi à l’académie',
      '<div style="font-family:Arial,sans-serif;color:#1D1D1B;max-width:520px"><h2 style="margin:0 0 10px">Salut ' || public.sans_balises(v.prenom) || ' !</h2>'
      || '<p style="margin:0 0 10px">Ça fait un moment qu’on ne t’a pas vu à l’académie B comme bois. Tes questions du jour t’attendent : 2 minutes, et c’est fait.</p>'
      || '<p style="margin:0 0 14px">Nouveau : le mode Survie. Une erreur et c’est fini… Jusqu’où iras-tu ?</p>'
      || '<p style="margin:0"><a href="https://b-comme-bois.github.io/academie/" style="background:#FDD400;color:#1D1D1B;padding:10px 18px;border-radius:12px;text-decoration:none;font-weight:bold">Revenir jouer</a></p></div>');
    update public.acces set relance = now() where joueur = v.joueur;
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.admin_relancer(uuid[]) from public, anon;
grant execute on function public.admin_relancer(uuid[]) to authenticated;
