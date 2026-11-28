-- Quiz en salle (façon Kahoot) et animateurs
-- À exécuter une fois dans Supabase (SQL Editor > New query > Run)

-- 1. Les animateurs (désignés par l'administrateur)
create table if not exists public.animateurs (id uuid primary key references auth.users(id) on delete cascade);
alter table public.animateurs enable row level security;
revoke all on public.animateurs from anon, authenticated;

create or replace function public.est_animateur()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where id = auth.uid())
      or exists (select 1 from public.animateurs where id = auth.uid());
$$;
revoke all on function public.est_animateur() from public, anon;
grant execute on function public.est_animateur() to authenticated;

create or replace function public.admin_set_animateur(cible uuid, actif boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'Accès réservé à l''administrateur'; end if;
  if actif then insert into public.animateurs (id) values (cible) on conflict do nothing;
  else delete from public.animateurs where id = cible; end if;
end; $$;
revoke all on function public.admin_set_animateur(uuid, boolean) from public, anon;
grant execute on function public.admin_set_animateur(uuid, boolean) to authenticated;

drop function if exists public.admin_joueurs();
create function public.admin_joueurs()
returns table (id uuid, email text, prenom text, nom text, agence text, total integer, etoiles integer,
               certifie boolean, maj timestamptz, inscrit timestamptz, derniere_connexion timestamptz, animateur boolean)
language plpgsql security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'Accès réservé à l''administrateur'; end if;
  return query
    select u.id, u.email::text, j.prenom, j.nom, j.agence, coalesce(j.total, 0), coalesce(j.etoiles, 0),
           coalesce(j.certifie, false), j.maj, u.created_at, u.last_sign_in_at,
           exists (select 1 from public.animateurs a where a.id = u.id)
    from auth.users u left join public.joueurs j on j.id = u.id
    order by u.created_at desc;
end; $$;
revoke all on function public.admin_joueurs() from public, anon;
grant execute on function public.admin_joueurs() to authenticated;

-- 2. Les salles, leurs joueurs et leurs réponses
create table if not exists public.salles (
  id uuid primary key default gen_random_uuid(),
  code text not null check (code ~ '^[0-9]{4}$'),
  hote uuid not null references auth.users(id) on delete cascade,
  hote_nom text not null default '' check (char_length(hote_nom) <= 40),
  famille text not null default 'agencement' check (char_length(famille) <= 30),
  sousfam text not null default '' check (char_length(sousfam) <= 80),
  nb smallint not null default 10 check (nb between 3 and 20),
  seed text not null default substr(md5(random()::text || clock_timestamp()::text), 1, 12),
  etat text not null default 'lobby' check (etat in ('lobby','question','reponse','classement','fini')),
  q smallint not null default -1,
  q_debut timestamptz,
  cree timestamptz not null default now()
);
create index if not exists salles_code_idx on public.salles (code, cree desc);

create table if not exists public.salle_joueurs (
  salle uuid not null references public.salles(id) on delete cascade,
  joueur uuid not null references auth.users(id) on delete cascade,
  nom text not null default '' check (char_length(nom) <= 40),
  agence text not null default '' check (char_length(agence) <= 20),
  score integer not null default 0,
  bonnes smallint not null default 0,
  rejoint timestamptz not null default now(),
  primary key (salle, joueur)
);

create table if not exists public.salle_reponses (
  salle uuid not null references public.salles(id) on delete cascade,
  joueur uuid not null references auth.users(id) on delete cascade,
  q smallint not null,
  choix smallint not null,
  correct boolean not null,
  points integer not null default 0,
  cree timestamptz not null default now(),
  primary key (salle, joueur, q)
);

create or replace function public.membre_salle(s uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.salle_joueurs where salle = s and joueur = auth.uid())
      or exists (select 1 from public.salles where id = s and hote = auth.uid());
$$;
revoke all on function public.membre_salle(uuid) from public, anon;
grant execute on function public.membre_salle(uuid) to authenticated;

alter table public.salles enable row level security;
alter table public.salle_joueurs enable row level security;
alter table public.salle_reponses enable row level security;
drop policy if exists "voir sa salle" on public.salles;
create policy "voir sa salle" on public.salles for select to authenticated using ((select public.membre_salle(id)));
drop policy if exists "voir les joueurs de sa salle" on public.salle_joueurs;
create policy "voir les joueurs de sa salle" on public.salle_joueurs for select to authenticated using ((select public.membre_salle(salle)));
drop policy if exists "voir les reponses" on public.salle_reponses;
create policy "voir les reponses" on public.salle_reponses for select to authenticated
  using (joueur = (select auth.uid()) or exists (select 1 from public.salles s where s.id = salle and s.hote = (select auth.uid())));
revoke all on public.salles, public.salle_joueurs, public.salle_reponses from anon;
grant select on public.salles, public.salle_joueurs, public.salle_reponses to authenticated;

-- 3. Les actions (toutes contrôlées par le serveur)
create or replace function public.salle_now()
returns timestamptz language sql stable as $$ select now() $$;
grant execute on function public.salle_now() to authenticated;

create or replace function public.salle_creer(p_famille text, p_sousfam text, p_nb integer, p_nom text)
returns public.salles language plpgsql security definer set search_path = '' as $$
declare c text; r public.salles; n int := 0;
begin
  if not public.est_animateur() then raise exception 'Réservé aux animateurs'; end if;
  loop
    c := lpad((floor(random() * 10000))::int::text, 4, '0');
    exit when not exists (select 1 from public.salles where code = c and etat <> 'fini' and cree > now() - interval '3 hours');
    n := n + 1; if n > 50 then raise exception 'Aucun code disponible'; end if;
  end loop;
  insert into public.salles (code, hote, hote_nom, famille, sousfam, nb)
    values (c, auth.uid(), left(coalesce(p_nom, ''), 40), left(coalesce(p_famille, 'agencement'), 30), left(coalesce(p_sousfam, ''), 80), least(greatest(p_nb, 3), 20))
    returning * into r;
  return r;
end; $$;

create or replace function public.salle_rejoindre(p_code text, p_nom text, p_agence text)
returns public.salles language plpgsql security definer set search_path = '' as $$
declare r public.salles;
begin
  select * into r from public.salles where code = p_code and etat = 'lobby' and cree > now() - interval '3 hours' order by cree desc limit 1;
  if r.id is null then raise exception 'Salle introuvable ou déjà commencée'; end if;
  insert into public.salle_joueurs (salle, joueur, nom, agence) values (r.id, auth.uid(), left(coalesce(p_nom, ''), 40), left(coalesce(p_agence, ''), 20))
    on conflict (salle, joueur) do update set nom = excluded.nom, agence = excluded.agence;
  return r;
end; $$;

create or replace function public.salle_etat(s uuid, p_etat text, p_q integer)
returns public.salles language plpgsql security definer set search_path = '' as $$
declare r public.salles;
begin
  update public.salles set etat = p_etat, q = p_q,
    q_debut = case when p_etat = 'question' then now() else q_debut end
  where id = s and hote = auth.uid() returning * into r;
  if r.id is null then raise exception 'Réservé à l''animateur de la salle'; end if;
  return r;
end; $$;

create or replace function public.salle_repondre(s uuid, p_q integer, p_choix integer, p_correct boolean, p_points integer)
returns void language plpgsql security definer set search_path = '' as $$
declare r public.salles; ok int;
begin
  select * into r from public.salles where id = s;
  if r.id is null or r.etat <> 'question' or r.q <> p_q or now() > r.q_debut + interval '25 seconds' then return; end if;
  if not exists (select 1 from public.salle_joueurs where salle = s and joueur = auth.uid()) then return; end if;
  insert into public.salle_reponses (salle, joueur, q, choix, correct, points)
    values (s, auth.uid(), p_q, p_choix, p_correct, case when p_correct then least(greatest(p_points, 0), 1000) else 0 end)
    on conflict do nothing;
  get diagnostics ok = row_count;
  if ok > 0 then
    update public.salle_joueurs set score = score + case when p_correct then least(greatest(p_points, 0), 1000) else 0 end,
      bonnes = bonnes + case when p_correct then 1 else 0 end
    where salle = s and joueur = auth.uid();
  end if;
end; $$;

revoke all on function public.salle_creer(text, text, integer, text) from public, anon;
revoke all on function public.salle_rejoindre(text, text, text) from public, anon;
revoke all on function public.salle_etat(uuid, text, integer) from public, anon;
revoke all on function public.salle_repondre(uuid, integer, integer, boolean, integer) from public, anon;
grant execute on function public.salle_creer(text, text, integer, text) to authenticated;
grant execute on function public.salle_rejoindre(text, text, text) to authenticated;
grant execute on function public.salle_etat(uuid, text, integer) to authenticated;
grant execute on function public.salle_repondre(uuid, integer, integer, boolean, integer) to authenticated;

-- 4. Temps réel
do $$ begin alter publication supabase_realtime add table public.salles; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.salle_joueurs; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.salle_reponses; exception when duplicate_object then null; end $$;
