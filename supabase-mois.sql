-- Classement du mois : meilleurs scores de chaque niveau joué dans le mois
-- À exécuter une fois dans Supabase (SQL Editor > New query > Run) — déjà exécuté
create table if not exists public.points_mois (
  joueur uuid not null references auth.users(id) on delete cascade,
  mois text not null check (mois ~ '^[0-9]{4}-[0-9]{2}$'),
  prenom text not null default '' check (char_length(prenom) <= 24),
  nom text not null default '' check (char_length(nom) <= 40),
  agence text not null default '' check (char_length(agence) <= 20),
  best jsonb not null default '{}'::jsonb,
  total integer not null default 0 check (total between 0 and 100000),
  maj timestamptz not null default now(),
  primary key (joueur, mois)
);
create index if not exists points_mois_classement_idx on public.points_mois (mois, total desc);

alter table public.points_mois enable row level security;
drop policy if exists "voir le classement du mois" on public.points_mois;
create policy "voir le classement du mois" on public.points_mois for select to authenticated using (true);
drop policy if exists "ajouter ses points du mois" on public.points_mois;
create policy "ajouter ses points du mois" on public.points_mois for insert to authenticated with check (joueur = (select auth.uid()));
drop policy if exists "modifier ses points du mois" on public.points_mois;
create policy "modifier ses points du mois" on public.points_mois for update to authenticated using (joueur = (select auth.uid())) with check (joueur = (select auth.uid()));
revoke all on public.points_mois from anon;
grant select, insert, update on public.points_mois to authenticated;
