-- Académie B comme bois : invités des salles animées (6 décembre 2026).
-- Sans compte, la seule chose permise est de participer à une salle animée, avec le code donné par l'animateur.
-- L'invité reçoit une connexion anonyme de Supabase (Authentication > Sign In / Providers > Allow anonymous sign-ins).
-- À exécuter dans Supabase > SQL Editor. Peut être relancé sans risque.

-- Vrai pour une connexion anonyme (invité), faux pour un compte
create or replace function public.est_invite()
returns boolean language sql stable set search_path = '' as $$
  select coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false)
$$;
revoke all on function public.est_invite() from public, anon;
grant execute on function public.est_invite() to authenticated;

-- Salles : ouvertes aux comptes validés et aux invités. Les règles « membre de la salle » restent en place :
-- un invité ne voit que la salle qu'il a rejointe.
do $$
declare t text;
begin
  foreach t in array array['salles', 'salle_joueurs', 'salle_reponses'] loop
    execute format('drop policy if exists "acces valide" on public.%I', t);
    execute format('create policy "acces valide" on public.%I as restrictive for all to authenticated using (public.est_valide() or public.est_invite()) with check (public.est_valide() or public.est_invite())', t);
  end loop;
end $$;

-- Joueurs : un invité ne peut ni lire la liste des joueurs ni se créer une fiche (donc pas de classement, pas de demande d'accès)
drop policy if exists "pas d invite" on public.joueurs;
create policy "pas d invite" on public.joueurs as restrictive for all to authenticated
  using (not public.est_invite()) with check (not public.est_invite());

-- Ménage : les connexions d'invités de plus de 2 jours sont supprimées chaque nuit
select cron.unschedule(jobid) from cron.job where jobname = 'academie-invites';
select cron.schedule('academie-invites', '30 3 * * *', $c$ delete from auth.users where is_anonymous and created_at < now() - interval '2 days' $c$);
