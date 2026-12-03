-- Ma maison (bloc 1, phase de test) : planches, boutique, poses, coffres, chantier client.
-- Voir le cahier des charges « Ma maison B comme bois ». Peut être relancé sans risque.
-- Principe de sécurité : aucune table n'est accessible directement ; tout passe par les fonctions ci-dessous.
-- Les planches sont calculées par la base à partir de ce qui y est déjà enregistré (réponses, progression, défis, Survie).

-- 1. Les tables
create table if not exists public.maison_testeurs (
  joueur uuid primary key references auth.users(id) on delete cascade,
  ajoute timestamptz not null default now()
);
create table if not exists public.maison_catalogue (
  produit text primary key check (char_length(produit) <= 20),
  nom text not null check (char_length(nom) <= 60),
  gamme text not null check (gamme in ('entree', 'milieu', 'haut')),
  prix integer not null default 0 check (prix between 0 and 5000),
  base boolean not null default true,             -- true : en vente dès le module terminé ; false : offert par les coffres
  emplacements text[] not null default '{}',
  ordre smallint not null default 0
);
create table if not exists public.maison_planches (
  id bigint generated always as identity primary key,
  joueur uuid not null references auth.users(id) on delete cascade,
  cle text not null check (char_length(cle) <= 60),   -- la raison du mouvement ; une seule ligne par joueur et par raison
  delta integer not null check (delta between -5000 and 5000),
  cree timestamptz not null default now(),
  unique (joueur, cle)
);
create table if not exists public.maison_produits (
  joueur uuid not null references auth.users(id) on delete cascade,
  produit text not null references public.maison_catalogue(produit) on delete cascade,
  source text not null check (source in ('achat', 'coffre')),
  cree timestamptz not null default now(),
  primary key (joueur, produit)
);
create table if not exists public.maison_poses (
  joueur uuid not null references auth.users(id) on delete cascade,
  emplacement text not null check (char_length(emplacement) <= 20),
  produit text not null references public.maison_catalogue(produit) on delete cascade,
  maj timestamptz not null default now(),
  primary key (joueur, emplacement)
);
create table if not exists public.maison_coffres (
  id bigint generated always as identity primary key,
  joueur uuid not null references auth.users(id) on delete cascade,
  cle text not null check (char_length(cle) <= 60),
  essence text not null check (essence in ('pin', 'chene', 'noyer')),
  ouvert boolean not null default false,
  contenu text,
  cree timestamptz not null default now(),
  ouvert_le timestamptz,
  unique (joueur, cle)
);
do $$ declare t text; begin
  foreach t in array array['maison_testeurs', 'maison_catalogue', 'maison_planches', 'maison_produits', 'maison_poses', 'maison_coffres'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated, public', t);
    execute format('grant select on public.%I to service_role', t);   -- pour la sauvegarde du dimanche
  end loop;
end $$;

-- 2. Le catalogue de la famille Agencement : les 12 produits enseignés dans l'app.
-- Emplacements : les usages cités dans les fiches de l'académie, ajustés par Robin le 3 déc. 2026
-- (compact stratifié aussi en plan de travail ; pas de crédence en massif 3 plis). Prix : réglage A. Gammes : à valider.
insert into public.maison_catalogue (produit, nom, gamme, prix, base, emplacements, ordre) values
  ('mel',       'Mélaminé',                  'entree', 30, true,  '{meubles,table}', 1),
  ('strat',     'Stratifié décor',           'milieu', 45, true,  '{plan,credence}', 2),
  ('ptagglo',   'Plan de travail aggloméré', 'entree', 35, true,  '{plan}', 3),
  ('compact',   'Compact stratifié',         'milieu', 55, true,  '{plan,terrasse}', 4),
  ('composite', 'Composites alu / PVC',      'milieu', 45, true,  '{plaque}', 5),
  ('about',     'Lamellé-collé abouté',      'entree', 40, true,  '{plan}', 6),
  ('troisplis', 'Massif 3 plis',             'milieu', 50, true,  '{table}', 7),
  ('hdf',       'Compact fibre HD',          'milieu', 0,  false, '{plan}', 8),
  ('solid',     'Résine / solid surface',    'haut',   0,  false, '{plan,credence}', 9),
  ('essf',      'Panneau essences fines',    'haut',   0,  false, '{meubles,table}', 10),
  ('placage',   'Placage essences fines',    'haut',   0,  false, '{plan,meubles}', 11),
  ('nonabout',  'Lamellé-collé non abouté',  'haut',   0,  false, '{plan,meubles,table}', 12)
on conflict (produit) do nothing;
-- Sur une base où le catalogue existait déjà : on applique les deux ajustements du 3 déc.
update public.maison_catalogue set emplacements = '{plan,terrasse}' where produit = 'compact';
update public.maison_catalogue set emplacements = '{table}' where produit = 'troisplis';
delete from public.maison_poses where emplacement = 'credence' and produit = 'troisplis';

-- 3. Qui voit la maison pendant le test : les administrateurs et les testeurs désignés
create or replace function public.maison_acces() returns boolean
language sql stable security definer set search_path = '' as $$
  select (select auth.uid()) is not null and public.est_valide()
     and (public.est_admin() or exists (select 1 from public.maison_testeurs t where t.joueur = (select auth.uid())))
$$;

-- 4. Le calcul des planches : rejouable à volonté, chaque raison n'est comptée qu'une fois
create or replace function public.maison_synchroniser(uid uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  depuis date; r record; n integer; k integer; etoiles integer; reussis integer := 0; bonus integer;
begin
  -- a. Les réponses, jour par jour (heure de Paris) : 3 planches pour une question réussie la première fois, 1 ensuite.
  --    10 planches de bonus dès 5 réponses dans la journée. Plafond : 150 planches par jour.
  select coalesce(max(substr(p.cle, 5)::date), date '2000-01-01') into depuis
    from public.maison_planches p where p.joueur = uid and p.cle like 'rep:%';
  for r in
    select j, count(*) as nb, coalesce(sum(pts), 0)::integer as pts from (
      select (x.cree at time zone 'Europe/Paris')::date as j,
             case when x.correct and not exists (select 1 from public.reponses a where a.joueur = uid and a.question = x.question and a.correct and a.id < x.id) then 3
                  when x.correct then 1 else 0 end as pts
        from public.reponses x where x.joueur = uid and (x.cree at time zone 'Europe/Paris')::date >= depuis
    ) s group by j
  loop
    bonus := case when r.nb >= 5 then 10 else 0 end;
    if bonus > 0 then
      insert into public.maison_planches (joueur, cle, delta) values (uid, 'jour:' || to_char(r.j, 'YYYY-MM-DD'), bonus) on conflict (joueur, cle) do nothing;
    end if;
    insert into public.maison_planches (joueur, cle, delta) values (uid, 'rep:' || to_char(r.j, 'YYYY-MM-DD'), least(r.pts, 150 - bonus))
      on conflict (joueur, cle) do update set delta = excluded.delta where public.maison_planches.delta < excluded.delta;
  end loop;

  -- b. Les étoiles (10 chacune), les niveaux sans faute (15) et le module terminé (100 et un coffre en noyer), niveaux 1 à 5
  for n in 1..5 loop
    select coalesce((j.progression -> 'prog' -> n::text ->> 'stars')::integer, 0) into etoiles from public.joueurs j where j.id = uid;
    etoiles := least(greatest(coalesce(etoiles, 0), 0), 3);
    if etoiles > 0 then reussis := reussis + 1; end if;
    for k in 1..etoiles loop
      insert into public.maison_planches (joueur, cle, delta) values (uid, 'etoile:' || n || '-' || k, 10) on conflict (joueur, cle) do nothing;
    end loop;
    if etoiles = 3 then
      insert into public.maison_planches (joueur, cle, delta) values (uid, 'sansfaute:' || n, 15) on conflict (joueur, cle) do nothing;
    end if;
  end loop;
  if reussis = 5 then
    insert into public.maison_planches (joueur, cle, delta) values (uid, 'module:agencement', 100) on conflict (joueur, cle) do nothing;
    insert into public.maison_coffres (joueur, cle, essence) values (uid, 'noyer:agencement', 'noyer') on conflict (joueur, cle) do nothing;
  end if;

  -- c. Le défi de la semaine : 30 planches et un coffre en chêne par défi joué
  for r in select d.semaine from public.defis d where d.joueur = uid and d.semaine ~ '^[0-9]{4}-S[0-9]{2}$' loop
    insert into public.maison_planches (joueur, cle, delta) values (uid, 'defi:' || r.semaine, 30) on conflict (joueur, cle) do nothing;
    insert into public.maison_coffres (joueur, cle, essence) values (uid, 'chene:' || r.semaine, 'chene') on conflict (joueur, cle) do nothing;
  end loop;

  -- d. La Survie : 2 planches par palier de 5 questions, sur le meilleur score de la semaine (40 au plus)
  for r in select s.semaine, s.record_semaine from public.survie s where s.joueur = uid and s.semaine ~ '^[0-9]{4}-S[0-9]{2}$' and s.record_semaine >= 5 loop
    insert into public.maison_planches (joueur, cle, delta) values (uid, 'survie:' || r.semaine, least((r.record_semaine / 5) * 2, 40))
      on conflict (joueur, cle) do update set delta = excluded.delta where public.maison_planches.delta < excluded.delta;
  end loop;

  -- e. Le coffre en pin : 5 jours joués dans la même semaine
  for r in
    select to_char(substr(p.cle, 6)::date, 'IYYY"-S"IW') as semaine from public.maison_planches p
     where p.joueur = uid and p.cle like 'jour:%' group by 1 having count(*) >= 5
  loop
    insert into public.maison_coffres (joueur, cle, essence) values (uid, 'pin:' || r.semaine, 'pin') on conflict (joueur, cle) do nothing;
  end loop;
end $$;

-- 5. L'état de la maison : ce que l'app affiche. Renvoie {"acces": false} à ceux qui ne sont pas testeurs.
create or replace function public.maison_etat() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); avant integer; apres integer; sem text := to_char((now() at time zone 'Europe/Paris')::date, 'IYYY"-S"IW');
begin
  if not public.maison_acces() then return jsonb_build_object('acces', false); end if;
  select coalesce(sum(delta), 0) into avant from public.maison_planches where joueur = uid;
  perform public.maison_synchroniser(uid);
  select coalesce(sum(delta), 0) into apres from public.maison_planches where joueur = uid;
  return jsonb_build_object(
    'acces', true, 'solde', apres, 'nouveau', apres - avant, 'semaine', sem,
    'module', exists (select 1 from public.maison_planches where joueur = uid and cle = 'module:agencement'),
    'catalogue', (select coalesce(jsonb_agg(jsonb_build_object('produit', c.produit, 'nom', c.nom, 'gamme', c.gamme, 'prix', c.prix, 'base', c.base, 'emplacements', to_jsonb(c.emplacements)) order by c.ordre), '[]'::jsonb) from public.maison_catalogue c),
    'produits', (select coalesce(jsonb_agg(p.produit), '[]'::jsonb) from public.maison_produits p where p.joueur = uid),
    'poses', (select coalesce(jsonb_object_agg(o.emplacement, o.produit), '{}'::jsonb) from public.maison_poses o where o.joueur = uid),
    'coffres', (select coalesce(jsonb_agg(jsonb_build_object('id', f.id, 'essence', f.essence) order by f.cree), '[]'::jsonb) from public.maison_coffres f where f.joueur = uid and not f.ouvert),
    'jours', (select count(*) from public.maison_planches where joueur = uid and cle like 'jour:%' and to_char(substr(cle, 6)::date, 'IYYY"-S"IW') = sem),
    'defi', exists (select 1 from public.maison_planches where joueur = uid and cle = 'defi:' || sem),
    'chantier', exists (select 1 from public.maison_planches where joueur = uid and cle = 'chantier:' || sem)
  );
end $$;

-- 6. Acheter un produit de la gamme de base (le module doit être terminé)
create or replace function public.maison_acheter(p_produit text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); c public.maison_catalogue%rowtype; solde integer;
begin
  if not public.maison_acces() then raise exception 'Non autorisé'; end if;
  perform public.maison_synchroniser(uid);
  select * into c from public.maison_catalogue where produit = p_produit;
  if not found or not c.base then raise exception 'Produit indisponible'; end if;
  if not exists (select 1 from public.maison_planches where joueur = uid and cle = 'module:agencement') then raise exception 'Rayon fermé'; end if;
  if exists (select 1 from public.maison_produits where joueur = uid and produit = p_produit) then raise exception 'Déjà acheté'; end if;
  perform pg_advisory_xact_lock(hashtext('maison:' || uid::text));
  select coalesce(sum(delta), 0) into solde from public.maison_planches where joueur = uid;
  if solde < c.prix then raise exception 'Pas assez de planches'; end if;
  insert into public.maison_planches (joueur, cle, delta) values (uid, 'achat:' || p_produit, -c.prix);
  insert into public.maison_produits (joueur, produit, source) values (uid, p_produit, 'achat');
  return public.maison_etat();
end $$;

-- 7. Poser un produit possédé à un emplacement où il convient (p_produit vide : retirer)
create or replace function public.maison_poser(p_emplacement text, p_produit text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid());
begin
  if not public.maison_acces() then raise exception 'Non autorisé'; end if;
  if coalesce(p_produit, '') = '' then
    delete from public.maison_poses where joueur = uid and emplacement = p_emplacement;
  else
    if not exists (select 1 from public.maison_produits where joueur = uid and produit = p_produit) then raise exception 'Produit non possédé'; end if;
    if not exists (select 1 from public.maison_catalogue where produit = p_produit and p_emplacement = any(emplacements)) then raise exception 'Ce produit ne convient pas ici'; end if;
    insert into public.maison_poses (joueur, emplacement, produit) values (uid, p_emplacement, p_produit)
      on conflict (joueur, emplacement) do update set produit = excluded.produit, maj = now();
  end if;
  return public.maison_etat();
end $$;

-- 8. Ouvrir un coffre : il offre un produit « à découvrir » pas encore possédé, sinon des planches
create or replace function public.maison_ouvrir_coffre(p_id bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); f public.maison_coffres%rowtype; p text; lot integer;
begin
  if not public.maison_acces() then raise exception 'Non autorisé'; end if;
  select * into f from public.maison_coffres where id = p_id and joueur = uid and not ouvert for update;
  if not found then raise exception 'Coffre introuvable'; end if;
  if f.essence = 'noyer' then   -- le noyer cherche d'abord dans le haut de gamme
    select c.produit into p from public.maison_catalogue c where not c.base and c.gamme = 'haut'
       and not exists (select 1 from public.maison_produits o where o.joueur = uid and o.produit = c.produit) order by random() limit 1;
  end if;
  if p is null and (f.essence <> 'pin' or random() < 0.5) then   -- le pin ne donne un produit qu'une fois sur deux
    select c.produit into p from public.maison_catalogue c where not c.base
       and not exists (select 1 from public.maison_produits o where o.joueur = uid and o.produit = c.produit) order by random() limit 1;
  end if;
  if p is not null then
    insert into public.maison_produits (joueur, produit, source) values (uid, p, 'coffre');
    update public.maison_coffres set ouvert = true, contenu = p, ouvert_le = now() where id = f.id;
    return jsonb_build_object('type', 'produit', 'produit', p, 'essence', f.essence, 'etat', public.maison_etat());
  end if;
  lot := case f.essence when 'pin' then 25 when 'chene' then 40 else 80 end;
  insert into public.maison_planches (joueur, cle, delta) values (uid, 'coffre:' || f.id, lot);
  update public.maison_coffres set ouvert = true, contenu = lot || ' planches', ouvert_le = now() where id = f.id;
  return jsonb_build_object('type', 'planches', 'planches', lot, 'essence', f.essence, 'etat', public.maison_etat());
end $$;

-- 9. Le chantier client de la semaine : 50 planches pour un bon conseil du premier coup, 25 sinon. Un par semaine.
create or replace function public.maison_chantier(p_bon boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); sem text := to_char((now() at time zone 'Europe/Paris')::date, 'IYYY"-S"IW');
begin
  if not public.maison_acces() then raise exception 'Non autorisé'; end if;
  insert into public.maison_planches (joueur, cle, delta) values (uid, 'chantier:' || sem, case when p_bon then 50 else 25 end)
    on conflict (joueur, cle) do nothing;
  return public.maison_etat();
end $$;

-- 10. Administration : désigner un testeur, et remettre la maison à zéro au lancement officiel.
-- La remise à zéro efface les achats, les poses et les coffres de tout le monde. Les planches sont ensuite
-- recalculées à partir de l'historique des quiz, qui, lui, n'est pas touché.
create or replace function public.maison_testeur(p_joueur uuid, p_actif boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'Réservé aux administrateurs'; end if;
  if p_actif then insert into public.maison_testeurs (joueur) values (p_joueur) on conflict do nothing;
  else delete from public.maison_testeurs where joueur = p_joueur; end if;
end $$;
create or replace function public.maison_remise_a_zero() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'Réservé aux administrateurs'; end if;
  delete from public.maison_poses where true;
  delete from public.maison_produits where true;
  delete from public.maison_coffres where true;
  delete from public.maison_planches where true;
end $$;

-- 11. Les droits : rien pour les visiteurs ; les comptes connectés n'appellent que les fonctions prévues pour l'app
revoke all on function public.maison_acces(), public.maison_synchroniser(uuid), public.maison_etat(), public.maison_acheter(text),
  public.maison_poser(text, text), public.maison_ouvrir_coffre(bigint), public.maison_chantier(boolean),
  public.maison_testeur(uuid, boolean), public.maison_remise_a_zero() from public, anon, authenticated;
grant execute on function public.maison_etat(), public.maison_acheter(text), public.maison_poser(text, text),
  public.maison_ouvrir_coffre(bigint), public.maison_chantier(boolean), public.maison_testeur(uuid, boolean),
  public.maison_remise_a_zero() to authenticated;
