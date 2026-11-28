-- Révision espacée, récap e-mail, tableau agence × panneau
-- À exécuter une fois dans Supabase (SQL Editor > New query > Run)

-- Désabonnement possible du récap du lundi
alter table public.joueurs add column if not exists emails boolean not null default true;

-- Taux de réussite par agence et par panneau (onglet Admin)
create or replace function public.admin_stats_agences()
returns table (agence text, famille text, total bigint, ratees bigint)
language plpgsql security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'Accès réservé à l''administrateur'; end if;
  return query
    select coalesce(j.agence, ''), r.famille, count(*), count(*) filter (where not r.correct)
    from public.reponses r left join public.joueurs j on j.id = r.joueur
    group by 1, 2;
end; $$;
revoke all on function public.admin_stats_agences() from public, anon;
grant execute on function public.admin_stats_agences() to authenticated;
