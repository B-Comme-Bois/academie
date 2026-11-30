-- Corrections de l'audit du 30 nov. 2026 (bugs, alertes, connexions, sécurité).
-- Peut être relancé sans risque.

-- 1. Notifications : la fonction « notifier » peut mettre plus de 5 s à démarrer.
--    Le délai d'attente des tâches de rappel (16 h) et de défi (lundi 8 h) passe à 30 s,
--    pour ne plus créer de fausse alerte « Timeout » (l'envoi, lui, partait bien).
select cron.alter_job(jobid, command := regexp_replace(command, '\)\s*;?\s*$', ', timeout_milliseconds := 30000)'))
  from cron.job where jobname in ('academie-rappel', 'academie-defi') and command !~ 'timeout_milliseconds';

-- 2. Fonctions de gestion des accès et de vérification : réservées aux comptes connectés
--    (elles contrôlaient déjà l'appelant ; recommandation du conseiller de sécurité Supabase).
revoke execute on function public.acces_decider from anon, public;
revoke execute on function public.admin_set_responsable from anon, public;
revoke execute on function public.acces_en_attente from anon, public;
revoke execute on function public.responsables_liste from anon, public;
revoke execute on function public.mon_acces from anon, public;
revoke execute on function public.est_valide() from anon, public;
revoke execute on function public.est_responsable() from anon, public;
grant execute on function public.acces_decider, public.admin_set_responsable, public.acces_en_attente,
  public.responsables_liste, public.mon_acces, public.est_valide(), public.est_responsable() to authenticated;

-- 3. Mode Survie : lecture des records par les comptes connectés (oubli à la création de la table)
grant select on public.survie to authenticated;

-- Contrôle : aucune fonction « security definer » ne doit rester appelable sans compte
select coalesce(string_agg(p.proname, ', '), 'aucune') as encore_ouvertes_sans_compte
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.prosecdef and has_function_privilege('anon', p.oid, 'execute');
