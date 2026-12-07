-- Plafonds anti-triche relevés pour 22 niveaux (Agencement, gamme, B’CONFIG, Nos services, Libre-service)
-- Un niveau parfait rapporte au plus 3 600 points : 22 × 3 600 = 79 200. Trois étoiles par niveau : 66.
-- Trop bas, ces plafonds bloquent l’envoi des scores au classement sans message d’erreur.
-- À exécuter une fois dans Supabase (SQL Editor > New query > Run)
alter table public.joueurs drop constraint if exists joueurs_total_plafond;
alter table public.joueurs add constraint joueurs_total_plafond check (total between 0 and 80000) not valid;

alter table public.joueurs drop constraint if exists joueurs_etoiles_check;
alter table public.joueurs add constraint joueurs_etoiles_check check (etoiles between 0 and 66) not valid;

alter table public.points_mois drop constraint if exists points_mois_total_plafond;
alter table public.points_mois add constraint points_mois_total_plafond check (total between 0 and 80000) not valid;
