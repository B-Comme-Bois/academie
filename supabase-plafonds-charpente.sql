-- Plafonds anti-triche relevés pour 36 niveaux (Agencement, gamme, B’CONFIG, Nos services, Libre-service, Terrasse, Bardage, Charpente & isolation)
-- Un niveau parfait rapporte au plus 3 600 points : 36 × 3 600 = 129 600, arrondi à 130 000. Trois étoiles par niveau : 108.
-- Trop bas, ces plafonds bloquent l’envoi des scores au classement sans message d’erreur.
-- À exécuter une fois dans Supabase (SQL Editor > New query > Run)
alter table public.joueurs drop constraint if exists joueurs_total_plafond;
alter table public.joueurs add constraint joueurs_total_plafond check (total between 0 and 130000) not valid;

alter table public.joueurs drop constraint if exists joueurs_etoiles_check;
alter table public.joueurs add constraint joueurs_etoiles_check check (etoiles between 0 and 108) not valid;

alter table public.points_mois drop constraint if exists points_mois_total_plafond;
alter table public.points_mois add constraint points_mois_total_plafond check (total between 0 and 130000) not valid;

-- Vérification
select conname, pg_get_constraintdef(oid) from pg_constraint
where conname in ('joueurs_total_plafond', 'joueurs_etoiles_check', 'points_mois_total_plafond');
