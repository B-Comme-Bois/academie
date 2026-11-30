-- Signalements : d'où vient le signalement (famille, niveau, mode de jeu, réponse choisie) et note de traitement.
-- Exécuté le 30 nov. 2026. Peut être relancé sans risque.
alter table public.signalements add column if not exists contexte jsonb;
alter table public.signalements add column if not exists note text;
alter table public.signalements drop constraint if exists signalements_contexte_taille;
alter table public.signalements add constraint signalements_contexte_taille check (contexte is null or pg_column_size(contexte) < 2000);
alter table public.signalements drop constraint if exists signalements_note_taille;
alter table public.signalements add constraint signalements_note_taille check (note is null or char_length(note) <= 500);
