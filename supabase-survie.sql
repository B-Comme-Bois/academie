-- Mode Survie : records personnels et records de la semaine (classement à part du classement du mois).
-- Exécuté le 30 nov. 2026. Peut être relancé sans risque.
create table if not exists public.survie (
  joueur uuid primary key references auth.users(id) on delete cascade,
  prenom text not null default '' check (char_length(prenom) <= 24),
  nom text not null default '' check (char_length(nom) <= 40),
  agence text not null default '' check (char_length(agence) <= 20),
  record integer not null default 0 check (record between 0 and 500),
  semaine text not null default '',
  record_semaine integer not null default 0 check (record_semaine between 0 and 500),
  maj timestamptz not null default now()
);
alter table public.survie enable row level security;
drop policy if exists "lire survie" on public.survie;
create policy "lire survie" on public.survie for select to authenticated using (true);
drop policy if exists "acces valide" on public.survie;
create policy "acces valide" on public.survie as restrictive for all to authenticated using (public.est_valide()) with check (public.est_valide());
-- Lecture par les comptes connectés (oubli corrigé lors de l'audit du 30 nov.) ; sauvegarde par la tâche du dimanche
grant select on public.survie to authenticated;
grant select on public.survie to service_role;

-- Enregistrement d'un score : uniquement le sien, plafonné, le record ne fait que monter
create or replace function public.survie_enregistrer(p_score integer, p_semaine text, p_prenom text, p_nom text, p_agence text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null or not public.est_valide() then raise exception 'Non autorisé'; end if;
  if p_score is null or p_score < 0 or p_score > 500 then raise exception 'Score invalide'; end if;
  if p_semaine !~ '^[0-9]{4}-S[0-9]{2}$' then raise exception 'Semaine invalide'; end if;
  insert into public.survie (joueur, prenom, nom, agence, record, semaine, record_semaine)
    values ((select auth.uid()), left(coalesce(p_prenom, ''), 24), left(coalesce(p_nom, ''), 40), left(coalesce(p_agence, ''), 20), p_score, p_semaine, p_score)
  on conflict (joueur) do update set
    prenom = excluded.prenom, nom = excluded.nom, agence = excluded.agence,
    record = greatest(public.survie.record, excluded.record),
    record_semaine = case when public.survie.semaine = excluded.semaine then greatest(public.survie.record_semaine, excluded.record_semaine) else excluded.record_semaine end,
    semaine = excluded.semaine, maj = now();
end $$;
revoke all on function public.survie_enregistrer(integer, text, text, text, text) from public, anon;
grant execute on function public.survie_enregistrer(integer, text, text, text, text) to authenticated;
