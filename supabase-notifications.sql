-- Remarque : la clé publique (anon) a été remplacée par un repère ; la remettre avant de relancer ce script.
-- Les délais d’attente des tâches ont été portés à 30 s (voir supabase-audit-30-11.sql).
-- Notifications push de l'académie : abonnements, clés (créées et rangées par la fonction « notifier »), envois programmés.
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;

-- Les téléphones abonnés
create table if not exists public.abonnements_push (
  endpoint text primary key,
  joueur uuid not null references auth.users(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  cree timestamptz not null default now()
);
alter table public.abonnements_push enable row level security;

-- Les clés de chiffrement (lisibles seulement par la fonction, jamais par l'app) et le suivi des envois programmés
create table if not exists public.config_push (id int primary key check (id = 1), public_key text not null, private_key text not null, cree timestamptz not null default now());
alter table public.config_push enable row level security;
create table if not exists public.envois_push (type text not null, cle text not null, fait timestamptz not null default now(), primary key (type, cle));
alter table public.envois_push enable row level security;
grant select, insert, update, delete on public.abonnements_push, public.config_push, public.envois_push to service_role;

-- S'abonner / se désabonner (uniquement pour soi)
create or replace function public.abonner_push(p_endpoint text, p_p256dh text, p_auth text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null or not public.est_valide() then raise exception 'Non autorisé'; end if;
  if char_length(p_endpoint) > 800 or char_length(p_p256dh) > 200 or char_length(p_auth) > 100 then raise exception 'Abonnement invalide'; end if;
  insert into public.abonnements_push (endpoint, joueur, p256dh, auth) values (p_endpoint, (select auth.uid()), p_p256dh, p_auth)
    on conflict (endpoint) do update set joueur = excluded.joueur, p256dh = excluded.p256dh, auth = excluded.auth, cree = now();
end $$;
create or replace function public.desabonner_push(p_endpoint text) returns void
language sql security definer set search_path = '' as $$
  delete from public.abonnements_push where endpoint = p_endpoint and joueur = (select auth.uid())
$$;
revoke all on function public.abonner_push(text, text, text), public.desabonner_push(text) from public, anon;
grant execute on function public.abonner_push(text, text, text), public.desabonner_push(text) to authenticated;

-- Invitation de duel : notification instantanée à l'adversaire
create or replace function public.notifier_duel() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform net.http_post(
    url := 'https://yudbpqktalngxjddgwlc.supabase.co/functions/v1/notifier',
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer [CLÉ PUBLIQUE ANON : la même que dans quiz-site/js/app.js]'),
    body := jsonb_build_object('type', 'duel', 'id', new.id));
  return new;
end $$;
revoke all on function public.notifier_duel() from public, anon, authenticated;
drop trigger if exists notifier_duel on public.duels;
create trigger notifier_duel after insert on public.duels for each row when (new.status = 'invite') execute function public.notifier_duel();

-- Envois programmés : rappel des questions du jour (16 h, heure d'hiver) et nouveau défi (lundi 8 h)
select cron.unschedule(jobid) from cron.job where jobname in ('academie-rappel', 'academie-defi');
select cron.schedule('academie-rappel', '0 15 * * *', $c$ select net.http_post(url := 'https://yudbpqktalngxjddgwlc.supabase.co/functions/v1/notifier', headers := '{"Content-Type":"application/json","Authorization":"Bearer [CLÉ PUBLIQUE ANON : la même que dans quiz-site/js/app.js]"}'::jsonb, body := '{"type":"rappel"}'::jsonb) $c$);
select cron.schedule('academie-defi', '0 7 * * 1', $c$ select net.http_post(url := 'https://yudbpqktalngxjddgwlc.supabase.co/functions/v1/notifier', headers := '{"Content-Type":"application/json","Authorization":"Bearer [CLÉ PUBLIQUE ANON : la même que dans quiz-site/js/app.js]"}'::jsonb, body := '{"type":"defi"}'::jsonb) $c$);
