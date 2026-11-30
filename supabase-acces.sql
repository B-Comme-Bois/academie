-- Accès à l'académie : adresses du groupe validées d'office, autres adresses validées par un responsable.
-- Les comptes créés avant ce script sont tous validés.
-- Prérequis pour les e-mails d'alerte : une clé API Brevo enregistrée dans le coffre-fort Supabase (Vault) sous le nom « brevo_api_key ».

create extension if not exists pg_net with schema extensions;

-- 1. Les responsables (désignés par l'administrateur) peuvent valider les demandes
create table if not exists public.responsables (id uuid primary key references auth.users(id) on delete cascade);
alter table public.responsables enable row level security;

-- 2. Le statut d'accès de chaque compte
create table if not exists public.acces (
  joueur uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  statut text not null default 'en_attente' check (statut in ('valide', 'en_attente')),
  alerte boolean not null default false,
  cree timestamptz not null default now(),
  decide_par uuid,
  decide_le timestamptz
);
alter table public.acces enable row level security;
drop policy if exists "voir son acces" on public.acces;
create policy "voir son acces" on public.acces for select to authenticated using (joueur = (select auth.uid()));

insert into public.acces (joueur, email, statut)
  select id, coalesce(email, ''), 'valide' from auth.users
  on conflict (joueur) do nothing;

-- 3. Fonctions utiles
create or replace function public.domaine_groupe(adresse text) returns boolean
language sql immutable set search_path = '' as $$
  select lower(split_part(coalesce(adresse, ''), '@', 2)) in ('bouney.fr', 'batibois.fr', 'dockbois.fr', 'bats79.fr')
$$;

create or replace function public.est_valide() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.acces a where a.joueur = (select auth.uid()) and a.statut = 'valide')
$$;

create or replace function public.est_responsable() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where id = (select auth.uid()))
      or exists (select 1 from public.responsables where id = (select auth.uid()))
$$;

create or replace function public.mon_acces() returns text
language sql stable security definer set search_path = '' as $$
  select coalesce((select statut from public.acces where joueur = (select auth.uid())), 'en_attente')
$$;

create or replace function public.sans_balises(t text) returns text
language sql immutable set search_path = '' as $$
  select replace(replace(replace(coalesce(t, ''), '&', ''), '<', ''), '>', '')
$$;

-- 4. Envoi d'un e-mail par Brevo (la clé reste dans le coffre-fort, jamais dans le code)
create or replace function public.envoyer_email(destinataires jsonb, sujet text, html text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_cle text;
begin
  select decrypted_secret into v_cle from vault.decrypted_secrets where name = 'brevo_api_key' limit 1;
  if v_cle is null or destinataires is null or jsonb_array_length(destinataires) = 0 then return; end if;
  perform net.http_post(
    url := 'https://api.brevo.com/v3/smtp/email',
    headers := jsonb_build_object('api-key', v_cle, 'content-type', 'application/json', 'accept', 'application/json'),
    body := jsonb_strip_nulls(jsonb_build_object(
      'sender', jsonb_build_object('name', 'B comme bois', 'email', 'robin@bouney.fr'),
      'to', jsonb_build_array(destinataires -> 0),
      'bcc', case when jsonb_array_length(destinataires) > 1 then destinataires - 0 else null end,
      'subject', sujet,
      'htmlContent', html)));
end $$;

-- 5. Alerte instantanée aux responsables quand une personne hors groupe a rempli son profil
create or replace function public.acces_alerte() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_dest jsonb; v_email text;
begin
  if coalesce(new.prenom, '') = '' then return new; end if;
  select email into v_email from public.acces where joueur = new.id and statut = 'en_attente' and alerte = false;
  if v_email is null then return new; end if;
  update public.acces set alerte = true where joueur = new.id;
  select jsonb_agg(jsonb_build_object('email', u.email)) into v_dest
    from auth.users u
    where u.email is not null and u.id in (select id from public.admins union select id from public.responsables);
  perform public.envoyer_email(v_dest,
    'Nouvelle demande d''accès à l''académie : ' || public.sans_balises(new.prenom) || ' ' || public.sans_balises(new.nom),
    '<div style="font-family:Arial,sans-serif;color:#1D1D1B"><h2 style="margin:0 0 8px">Nouvelle demande d''accès</h2>'
    || '<p style="margin:0 0 6px"><b>' || public.sans_balises(new.prenom) || ' ' || public.sans_balises(new.nom) || '</b>'
    || ' · agence ' || public.sans_balises(new.agence) || '</p>'
    || '<p style="margin:0 0 14px">Adresse : ' || public.sans_balises(v_email) || ' (hors des adresses du groupe)</p>'
    || '<p style="margin:0 0 14px"><a href="https://b-comme-bois.github.io/academie/" style="background:#FDD400;color:#1D1D1B;padding:10px 18px;border-radius:12px;text-decoration:none;font-weight:bold">Ouvrir l’académie pour valider</a></p>'
    || '<p style="margin:0;font-size:13px;color:#6B625C">Dans l’académie : roue crantée, puis « Demandes d’accès ».</p></div>');
  return new;
end $$;
drop trigger if exists acces_alerte on public.joueurs;
create trigger acces_alerte after insert or update of prenom on public.joueurs
  for each row execute function public.acces_alerte();

-- 6. Statut à la création de chaque compte
create or replace function public.acces_nouveau_compte() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.acces (joueur, email, statut)
    values (new.id, coalesce(new.email, ''), case when public.domaine_groupe(new.email) then 'valide' else 'en_attente' end)
    on conflict (joueur) do nothing;
  return new;
end $$;
drop trigger if exists acces_nouveau_compte on auth.users;
create trigger acces_nouveau_compte after insert on auth.users
  for each row execute function public.acces_nouveau_compte();

-- 7. Les demandes en attente, et la décision (réservées aux responsables et à l'administrateur)
create or replace function public.acces_en_attente()
returns table (joueur uuid, email text, prenom text, nom text, agence text, cree timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.est_responsable() then raise exception 'Réservé aux responsables'; end if;
  return query
    select a.joueur, a.email, j.prenom, j.nom, j.agence, a.cree
    from public.acces a join public.joueurs j on j.id = a.joueur
    where a.statut = 'en_attente' and coalesce(j.prenom, '') <> ''
    order by a.cree;
end $$;

create or replace function public.acces_decider(cible uuid, accepter boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v_email text; v_prenom text;
begin
  if not public.est_responsable() then raise exception 'Réservé aux responsables'; end if;
  select a.email, j.prenom into v_email, v_prenom
    from public.acces a left join public.joueurs j on j.id = a.joueur
    where a.joueur = cible and a.statut = 'en_attente';
  if v_email is null then raise exception 'Demande introuvable ou déjà traitée'; end if;
  if accepter then
    update public.acces set statut = 'valide', decide_par = (select auth.uid()), decide_le = now() where joueur = cible;
    perform public.envoyer_email(jsonb_build_array(jsonb_build_object('email', v_email)),
      'Ton accès à l’académie B comme bois est validé',
      '<div style="font-family:Arial,sans-serif;color:#1D1D1B"><h2 style="margin:0 0 8px">Bienvenue ' || public.sans_balises(v_prenom) || ' !</h2>'
      || '<p style="margin:0 0 14px">Ton accès à l’académie B comme bois vient d’être validé.</p>'
      || '<p style="margin:0"><a href="https://b-comme-bois.github.io/academie/" style="background:#FDD400;color:#1D1D1B;padding:10px 18px;border-radius:12px;text-decoration:none;font-weight:bold">Ouvrir l’académie</a></p></div>');
  else
    delete from auth.users where id = cible;
  end if;
end $$;

-- 8. Nommer ou retirer un responsable (administrateur uniquement)
create or replace function public.admin_set_responsable(cible uuid, actif boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'Réservé à l''administrateur'; end if;
  if actif then insert into public.responsables (id) values (cible) on conflict do nothing;
  else delete from public.responsables where id = cible; end if;
end $$;

create or replace function public.responsables_liste() returns setof uuid
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'Réservé à l''administrateur'; end if;
  return query select id from public.responsables;
end $$;

-- 9. Verrou : sans accès validé, aucune lecture ni écriture (règles « restrictives », qui s'ajoutent aux règles existantes)
do $$
declare t text;
begin
  foreach t in array array['reponses', 'signalements', 'defis', 'duels', 'points_mois', 'salles', 'salle_joueurs', 'salle_reponses'] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop policy if exists "acces valide" on public.%I', t);
      execute format('create policy "acces valide" on public.%I as restrictive for all to authenticated using (public.est_valide()) with check (public.est_valide())', t);
    end if;
  end loop;
end $$;
drop policy if exists "acces valide" on public.joueurs;
create policy "acces valide" on public.joueurs as restrictive for all to authenticated
  using (public.est_valide() or id = (select auth.uid())) with check (public.est_valide() or id = (select auth.uid()));

-- 10. Droits
revoke all on function public.envoyer_email(jsonb, text, text) from public, anon, authenticated;
revoke all on function public.acces_alerte() from public, anon, authenticated;
revoke all on function public.acces_nouveau_compte() from public, anon, authenticated;
grant execute on function public.est_valide(), public.est_responsable(), public.mon_acces(), public.domaine_groupe(text) to authenticated;
grant execute on function public.acces_en_attente(), public.acces_decider(uuid, boolean), public.admin_set_responsable(uuid, boolean), public.responsables_liste() to authenticated;
revoke execute on function public.acces_en_attente(), public.acces_decider(uuid, boolean), public.admin_set_responsable(uuid, boolean), public.responsables_liste(), public.mon_acces() from anon;
grant select on public.acces, public.responsables to service_role;
