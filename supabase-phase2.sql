-- Phase 2 : administrateur, réponses, signalements
-- À exécuter une fois dans Supabase (SQL Editor > New query > Run)

-- 1. Les administrateurs
create table if not exists public.admins (
  id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create or replace function public.est_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where id = auth.uid());
$$;
revoke all on function public.est_admin() from public, anon;
grant execute on function public.est_admin() to authenticated;

insert into public.admins (id)
  select id from auth.users where lower(email) = 'robin@bouney.fr'
  on conflict do nothing;

-- 2. Les réponses de chaque partie (pour repérer les questions les plus ratées)
create table if not exists public.reponses (
  id bigint generated always as identity primary key,
  joueur uuid not null references auth.users(id) on delete cascade,
  question text not null check (char_length(question) <= 300),
  famille text not null default '' check (char_length(famille) <= 20),
  niveau smallint not null default 0,
  correct boolean not null,
  duree real,
  cree timestamptz not null default now()
);
alter table public.reponses enable row level security;
drop policy if exists "enregistrer ses reponses" on public.reponses;
create policy "enregistrer ses reponses" on public.reponses
  for insert to authenticated with check ((select auth.uid()) = joueur);
drop policy if exists "admin lit les reponses" on public.reponses;
create policy "admin lit les reponses" on public.reponses
  for select to authenticated using ((select public.est_admin()));
revoke all on public.reponses from anon;
grant insert, select on public.reponses to authenticated;

-- 3. Les signalements d'erreurs
create table if not exists public.signalements (
  id bigint generated always as identity primary key,
  joueur uuid references auth.users(id) on delete set null,
  question text not null check (char_length(question) <= 300),
  message text not null check (char_length(message) between 1 and 1000),
  traite boolean not null default false,
  cree timestamptz not null default now()
);
alter table public.signalements enable row level security;
drop policy if exists "signaler" on public.signalements;
create policy "signaler" on public.signalements
  for insert to authenticated with check ((select auth.uid()) = joueur);
drop policy if exists "admin lit les signalements" on public.signalements;
create policy "admin lit les signalements" on public.signalements
  for select to authenticated using ((select public.est_admin()));
drop policy if exists "admin traite les signalements" on public.signalements;
create policy "admin traite les signalements" on public.signalements
  for update to authenticated using ((select public.est_admin())) with check ((select public.est_admin()));
drop policy if exists "admin supprime les signalements" on public.signalements;
create policy "admin supprime les signalements" on public.signalements
  for delete to authenticated using ((select public.est_admin()));
revoke all on public.signalements from anon;
grant insert, select, update, delete on public.signalements to authenticated;

-- 4. Liste des joueurs pour l'administrateur (avec e-mail et dernière connexion)
create or replace function public.admin_joueurs()
returns table (id uuid, email text, prenom text, agence text, total integer, etoiles integer,
               certifie boolean, maj timestamptz, inscrit timestamptz, derniere_connexion timestamptz)
language plpgsql security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'Accès réservé à l''administrateur'; end if;
  return query
    select u.id, u.email::text, j.prenom, j.agence, coalesce(j.total, 0), coalesce(j.etoiles, 0),
           coalesce(j.certifie, false), j.maj, u.created_at, u.last_sign_in_at
    from auth.users u left join public.joueurs j on j.id = u.id
    order by u.created_at desc;
end;
$$;
revoke all on function public.admin_joueurs() from public, anon;
grant execute on function public.admin_joueurs() to authenticated;

-- 5. Statistiques par question pour l'administrateur
create or replace function public.admin_stats_questions()
returns table (question text, famille text, niveau smallint, total bigint, ratees bigint)
language plpgsql security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'Accès réservé à l''administrateur'; end if;
  return query
    select r.question, r.famille, r.niveau, count(*), count(*) filter (where not r.correct)
    from public.reponses r group by r.question, r.famille, r.niveau;
end;
$$;
revoke all on function public.admin_stats_questions() from public, anon;
grant execute on function public.admin_stats_questions() to authenticated;

-- 6. Suppression d'un compte par l'administrateur
create or replace function public.admin_supprimer_compte(cible uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'Accès réservé à l''administrateur'; end if;
  if cible = auth.uid() then raise exception 'Supprime ton propre compte depuis Mes trophées'; end if;
  delete from auth.users where id = cible;
end;
$$;
revoke all on function public.admin_supprimer_compte(uuid) from public, anon;
grant execute on function public.admin_supprimer_compte(uuid) to authenticated;
