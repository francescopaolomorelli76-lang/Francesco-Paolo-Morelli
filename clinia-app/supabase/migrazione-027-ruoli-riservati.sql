-- =====================================================================
-- CLINIA APP · Migrazione 027 (01/12/2026)
-- Accessi riservati: FPM e la direzione di Clinia si registrano dall'app con la loro e-mail;
-- il database assegna il ruolo in automatico. È sicuro perché l'account si attiva solo dopo
-- la conferma dalla casella di posta (conferma e-mail obbligatoria in Supabase).
-- Per cambiare l'e-mail di Marco basta aggiornare questa tabella.
-- © 2026 FPM WebDesignTech – Francesco Paolo Morelli. Tutti i diritti riservati.
-- =====================================================================
create table if not exists public.ruoli_riservati (
  email text primary key check (email = lower(email)),
  ruolo public.ruolo_utente not null check (ruolo in ('admin','titolare'))
);
alter table public.ruoli_riservati enable row level security;   -- nessuna policy: non leggibile né modificabile dall'app
insert into public.ruoli_riservati (email, ruolo) values
  ('fpm@fpmwebdesigntech.it', 'admin'),
  ('titolare@cliniamatera.it', 'titolare')
on conflict (email) do nothing;

create or replace function public.nuovo_utente() returns trigger
language plpgsql security definer set search_path = public as $$
declare r public.ruolo_utente;
begin
  select ruolo into r from public.ruoli_riservati where email = lower(new.email);
  insert into public.profiles (id, email, nome, cognome, ruolo)
  values (new.id, new.email,
          new.raw_user_meta_data->>'nome',
          new.raw_user_meta_data->>'cognome',
          coalesce(r, case when new.raw_user_meta_data->>'ruolo' = 'specialista' then 'specialista'::public.ruolo_utente
                           else 'paziente'::public.ruolo_utente end))
  on conflict (id) do nothing;
  return new;
end $$;
