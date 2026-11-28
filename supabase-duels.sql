-- Duels en direct entre collègues
-- À exécuter une fois dans Supabase (SQL Editor > New query > Run)

create table if not exists public.duels (
  id uuid primary key default gen_random_uuid(),
  seed text not null default substr(md5(random()::text || clock_timestamp()::text), 1, 12),
  challenger uuid not null references auth.users(id) on delete cascade,
  opponent uuid not null references auth.users(id) on delete cascade,
  c_nom text not null default '' check (char_length(c_nom) <= 40),
  o_nom text not null default '' check (char_length(o_nom) <= 40),
  status text not null default 'invite' check (status in ('invite','accepte','refuse','annule','termine')),
  cree timestamptz not null default now(),
  debut timestamptz,
  c_parti timestamptz, o_parti timestamptz,
  c_score integer, c_bonnes smallint,
  o_score integer, o_bonnes smallint,
  check (challenger <> opponent)
);
create index if not exists duels_opponent_idx on public.duels (opponent, cree desc);
create index if not exists duels_challenger_idx on public.duels (challenger, cree desc);

alter table public.duels enable row level security;
drop policy if exists "voir ses duels" on public.duels;
create policy "voir ses duels" on public.duels
  for select to authenticated using ((select auth.uid()) in (challenger, opponent));
drop policy if exists "lancer un duel" on public.duels;
create policy "lancer un duel" on public.duels
  for insert to authenticated with check ((select auth.uid()) = challenger and status = 'invite');
revoke all on public.duels from anon;
grant select, insert on public.duels to authenticated;

-- Accepter ou refuser une invitation (valable 5 minutes)
create or replace function public.duel_repondre(d uuid, accepter boolean)
returns public.duels language plpgsql security definer set search_path = '' as $$
declare r public.duels;
begin
  select * into r from public.duels where id = d for update;
  if r.id is null or r.opponent <> auth.uid() then raise exception 'Duel introuvable'; end if;
  if r.status <> 'invite' or r.cree < now() - interval '5 minutes' then raise exception 'Invitation expirée'; end if;
  update public.duels set status = case when accepter then 'accepte' else 'refuse' end,
    debut = case when accepter then now() + interval '6 seconds' else null end
  where id = d returning * into r;
  return r;
end; $$;

-- Annuler son invitation
create or replace function public.duel_annuler(d uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.duels set status = 'annule' where id = d and challenger = auth.uid() and status = 'invite';
end; $$;

-- Démarrer sa partie : une seule fois par joueur
create or replace function public.duel_commencer(d uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare r public.duels;
begin
  select * into r from public.duels where id = d for update;
  if r.id is null or auth.uid() not in (r.challenger, r.opponent) then raise exception 'Duel introuvable'; end if;
  if r.status <> 'accepte' then raise exception 'Duel non disponible'; end if;
  if auth.uid() = r.challenger then
    if r.c_parti is not null then raise exception 'Duel déjà commencé'; end if;
    update public.duels set c_parti = now() where id = d;
  else
    if r.o_parti is not null then raise exception 'Duel déjà commencé'; end if;
    update public.duels set o_parti = now() where id = d;
  end if;
end; $$;

-- Enregistrer son résultat (une seule fois)
create or replace function public.duel_resultat(d uuid, score integer, bonnes integer)
returns public.duels language plpgsql security definer set search_path = '' as $$
declare r public.duels;
begin
  select * into r from public.duels where id = d for update;
  if r.id is null or auth.uid() not in (r.challenger, r.opponent) then raise exception 'Duel introuvable'; end if;
  if auth.uid() = r.challenger and r.c_score is null and r.c_parti is not null then
    update public.duels set c_score = least(greatest(score,0),5000), c_bonnes = least(greatest(bonnes,0),10) where id = d;
  elsif auth.uid() = r.opponent and r.o_score is null and r.o_parti is not null then
    update public.duels set o_score = least(greatest(score,0),5000), o_bonnes = least(greatest(bonnes,0),10) where id = d;
  end if;
  update public.duels set status = 'termine' where id = d and c_score is not null and o_score is not null;
  select * into r from public.duels where id = d;
  return r;
end; $$;

revoke all on function public.duel_repondre(uuid, boolean) from public, anon;
revoke all on function public.duel_annuler(uuid) from public, anon;
revoke all on function public.duel_commencer(uuid) from public, anon;
revoke all on function public.duel_resultat(uuid, integer, integer) from public, anon;
grant execute on function public.duel_repondre(uuid, boolean) to authenticated;
grant execute on function public.duel_annuler(uuid) to authenticated;
grant execute on function public.duel_commencer(uuid) to authenticated;
grant execute on function public.duel_resultat(uuid, integer, integer) to authenticated;

-- Temps réel : prévenir les joueurs instantanément
do $$ begin
  alter publication supabase_realtime add table public.duels;
exception when duplicate_object then null; end $$;
