-- Bilan mensuel des accès : envoyé le 1er du mois vers 8 h (heure d'hiver) aux administrateurs.
-- Il garde aussi active la clé Brevo des alertes (Brevo désactive une clé sans appel pendant 90 jours).
-- Exécuté le 30 nov. 2026. Nécessite envoyer_email (supabase-acces.sql) et pg_cron.
create or replace function public.bilan_acces_mensuel() returns void
language plpgsql security definer set search_path = '' as $$
declare v_dest jsonb; v_nouveaux int; v_hors int; v_valides int; v_attente int; v_resp int; v_total int;
begin
  select count(*) into v_nouveaux from public.acces where cree >= now() - interval '1 month';
  select count(*) into v_hors from public.acces where cree >= now() - interval '1 month' and not public.domaine_groupe(email);
  select count(*) into v_valides from public.acces where decide_le >= now() - interval '1 month' and statut = 'valide';
  select count(*) into v_attente from public.acces a join public.joueurs j on j.id = a.joueur where a.statut = 'en_attente' and coalesce(j.prenom, '') <> '';
  select count(*) into v_resp from public.responsables;
  select count(*) into v_total from public.acces where statut = 'valide';
  select jsonb_agg(jsonb_build_object('email', u.email)) into v_dest from auth.users u where u.email is not null and u.id in (select id from public.admins);
  perform public.envoyer_email(v_dest,
    'Bilan du mois : les accès à l''académie',
    '<div style="font-family:Arial,sans-serif;color:#1D1D1B;max-width:560px"><h2 style="margin:0 0 10px">Bilan du mois des accès</h2>'
    || '<p style="margin:0 0 6px"><b>' || v_nouveaux || '</b> nouveau(x) compte(s) ce mois-ci, dont <b>' || v_hors || '</b> hors des adresses du groupe.</p>'
    || '<p style="margin:0 0 6px"><b>' || v_valides || '</b> accès validé(s) par un responsable ce mois-ci.</p>'
    || '<p style="margin:0 0 6px"><b>' || v_attente || '</b> demande(s) en attente de validation.</p>'
    || '<p style="margin:0 0 14px"><b>' || v_total || '</b> comptes actifs au total · <b>' || v_resp || '</b> responsable(s) nommé(s).</p>'
    || '<p style="margin:0 0 14px"><a href="https://b-comme-bois.github.io/academie/" style="background:#FDD400;color:#1D1D1B;padding:10px 18px;border-radius:12px;text-decoration:none;font-weight:bold">Ouvrir l’académie</a></p>'
    || '<p style="margin:0;font-size:12px;color:#6B625C">Cet e-mail mensuel garde aussi active la clé d’envoi des alertes de demande d’accès.</p></div>');
end $$;
revoke all on function public.bilan_acces_mensuel() from public, anon, authenticated;
select cron.unschedule(jobid) from cron.job where jobname = 'academie-bilan-acces';
select cron.schedule('academie-bilan-acces', '0 7 1 * *', $c$ select public.bilan_acces_mensuel() $c$);
