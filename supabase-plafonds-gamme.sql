-- Plafonds anti-triche relevés pour les 18 niveaux (Agencement, gamme, B’CONFIG, Nos services)
-- Un niveau parfait rapporte au plus 3 600 points : 18 × 3 600 = 64 800. Trois étoiles par niveau : 54.
-- L’ancien plafond (22 000 points, prévu pour 6 niveaux) bloquait l’envoi des scores au classement.
-- À exécuter une fois dans Supabase (SQL Editor > New query > Run)
alter table public.joueurs drop constraint if exists joueurs_total_plafond;
alter table public.joueurs add constraint joueurs_total_plafond check (total between 0 and 65000) not valid;

alter table public.joueurs drop constraint if exists joueurs_etoiles_check;
alter table public.joueurs add constraint joueurs_etoiles_check check (etoiles between 0 and 60) not valid;

alter table public.points_mois drop constraint if exists points_mois_total_plafond;
alter table public.points_mois add constraint points_mois_total_plafond check (total between 0 and 65000) not valid;
