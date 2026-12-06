-- Académie B comme bois : durcissement du 6 décembre 2026 (suite au contrôle de sécurité).
-- À exécuter dans Supabase > SQL Editor. Peut être relancé sans risque.

-- 1) Notifications programmées : seule la base peut déclencher le rappel du jour et l'annonce du défi.
--    La base crée un ticket à usage unique, le joint à son appel, et la fonction « notifier » le vérifie puis le détruit.
create table if not exists public.tickets_push (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  cree timestamptz not null default now()
);
alter table public.tickets_push enable row level security;
revoke all on public.tickets_push from anon, authenticated;
grant select, delete on public.tickets_push to service_role;

create or replace function public.ticket_push(p_type text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  delete from public.tickets_push where cree < now() - interval '1 hour';
  insert into public.tickets_push (type) values (p_type) returning id into v_id;
  return v_id;
end $$;
revoke all on function public.ticket_push(text) from public, anon, authenticated;

-- Les deux envois programmés joignent désormais leur ticket (le reste de la commande ne change pas)
select cron.alter_job(jobid, command := regexp_replace(command,
  $r$body\s*:=\s*'\{"type":"rappel"\}'::jsonb$r$,
  $n$body := jsonb_build_object('type', 'rappel', 'ticket', public.ticket_push('rappel'))$n$))
from cron.job where jobname = 'academie-rappel';
select cron.alter_job(jobid, command := regexp_replace(command,
  $r$body\s*:=\s*'\{"type":"defi"\}'::jsonb$r$,
  $n$body := jsonb_build_object('type', 'defi', 'ticket', public.ticket_push('defi'))$n$))
from cron.job where jobname = 'academie-defi';

-- 2) Droits inutiles : depuis le site, personne ne doit pouvoir vider une table, y poser un déclencheur
--    ou y accrocher une clé étrangère. Les lectures et écritures normales ne changent pas.
revoke truncate, trigger, references on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke truncate, trigger, references on tables from anon, authenticated;
