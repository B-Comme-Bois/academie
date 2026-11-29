-- Sécurité : plafonds anti-triche (un niveau parfait rapporte au plus 3 600 points, les 6 niveaux 20 700)
-- À exécuter une fois dans Supabase (SQL Editor > New query > Run)
alter table public.joueurs drop constraint if exists joueurs_total_plafond;
alter table public.joueurs add constraint joueurs_total_plafond check (total between 0 and 22000) not valid;

alter table public.defis drop constraint if exists defis_score_plafond;
alter table public.defis add constraint defis_score_plafond check (score between 0 and 4000) not valid;
alter table public.defis drop constraint if exists defis_bonnes_plafond;
alter table public.defis add constraint defis_bonnes_plafond check (bonnes between 0 and 10) not valid;

alter table public.points_mois drop constraint if exists points_mois_total_plafond;
alter table public.points_mois add constraint points_mois_total_plafond check (total between 0 and 22000) not valid;
