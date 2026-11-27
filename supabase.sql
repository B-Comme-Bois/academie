-- Quiz panneaux d’agencement B comme bois
-- À coller dans Supabase : SQL Editor > New query > Run

-- 1. La table des joueurs (une fiche par compte)
create table if not exists public.joueurs (
  id uuid primary key references auth.users(id) on delete cascade,
  prenom text not null default 'Anonyme' check (char_length(prenom) between 1 and 24),
  agence text not null default '',
  total integer not null default 0 check (total between 0 and 999999),
  etoiles integer not null default 0 check (etoiles between 0 and 18),
  certifie boolean not null default false,
  progression jsonb not null default '{}'::jsonb,
  maj timestamptz not null default now()
);

-- Liste des agences autorisées (à mettre à jour ici et dans quiz-site/js/app.js)
alter table public.joueurs drop constraint if exists joueurs_agence_check;
alter table public.joueurs add constraint joueurs_agence_check
  check (agence in ('', 'Bouney', 'Beaumartin', 'Batibois', 'DockBois', 'Autre'));

-- 2. Les règles de sécurité : les joueurs connectés voient le classement,
--    chacun ne crée, ne modifie et ne supprime que sa propre fiche
alter table public.joueurs enable row level security;

drop policy if exists "lecture par les joueurs connectes" on public.joueurs;
create policy "lecture par les joueurs connectes" on public.joueurs
  for select to authenticated using (true);

drop policy if exists "creer sa fiche" on public.joueurs;
create policy "creer sa fiche" on public.joueurs
  for insert to authenticated with check ((select auth.uid()) = id);

drop policy if exists "modifier sa fiche" on public.joueurs;
create policy "modifier sa fiche" on public.joueurs
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists "supprimer sa fiche" on public.joueurs;
create policy "supprimer sa fiche" on public.joueurs
  for delete to authenticated using ((select auth.uid()) = id);

revoke all on public.joueurs from anon;
grant select, insert, update, delete on public.joueurs to authenticated;

-- 3. Suppression de compte par le joueur lui-même (RGPD)
create or replace function public.supprimer_mon_compte()
returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.supprimer_mon_compte() from public, anon;
grant execute on function public.supprimer_mon_compte() to authenticated;

-- 4. Le « réveil » utilisé par GitHub tous les 3 jours
create or replace function public.ping()
returns timestamptz language sql stable as $$ select now() $$;
grant execute on function public.ping() to anon, authenticated;
