-- =====================================================================
-- CLINIA APP · Migrazione 026 (01/12/2026) — DA APPLICARE SOLO DOPO L'OK DI FPM
-- Collegamento dell'app al database: tutti i dati condivisi in una tabella con regole su chi vede cosa.
--   · Ogni riga ha l'elenco di chi può vederla (vis): 'public', 'admin' (FPM), 'titolare' (Clinia),
--     'spec:<id>' (un dottore o ente), 'user:<email>' (un paziente).
--   · FPM non vede le conversazioni con i pazienti né le loro visite (dati sanitari).
--   · Regole del server: solo FPM attiva pacchetti, conferma pagamenti, approva riepiloghi e regole;
--     Clinia registra; registro compensi e pagamenti non si cancellano.
-- Sostituisce, per l'app, le tabelle della migrazione 025 (che resta facoltativa).
-- © 2026 FPM WebDesignTech – Francesco Paolo Morelli. Tutti i diritti riservati.
-- =====================================================================
create table if not exists public.app_dati (
  kind          text not null,
  id            text not null,
  dati          jsonb not null,
  vis           text[] not null default '{}',
  aggiornato_il timestamptz not null default now(),
  aggiornato_da uuid default auth.uid(),
  primary key (kind, id)
);
create index if not exists app_dati_vis on public.app_dati using gin (vis);

-- Le "parti" dell'utente collegato (chi sono io per le regole di lettura)
create or replace function public.email_utente() returns text language sql stable as $$
  select lower(nullif(coalesce(auth.jwt() ->> 'email', ''), ''))
$$;
create or replace function public.parti_app() returns text[]
language sql stable security definer set search_path = public as $$
  select array_remove(
    array[ case when email_utente() is not null then 'user:' || email_utente() end,
           case when sono_titolare() then 'titolare' end,
           case when sono_admin() then 'admin' end ]
    || coalesce((select array_agg('spec:' || a.id) from app_dati a
                 where a.kind = 'accessi' and lower(a.dati ->> 'email') = email_utente() and a.dati ->> 'stato' = 'approvato'), '{}')
    || coalesce((select array_agg('spec:' || s.id) from specialists s where s.user_id = auth.uid()), '{}'),
    null)
$$;

alter table public.app_dati enable row level security;
drop policy if exists ad_leggi on public.app_dati;
drop policy if exists ad_scrivi on public.app_dati;
drop policy if exists ad_modifica on public.app_dati;
drop policy if exists ad_cancella on public.app_dati;
create policy ad_leggi on public.app_dati for select using ('public' = any(vis) or vis && public.parti_app());
-- si scrive solo se si è tra chi può vedere la riga (le notifiche si possono mandare a chiunque)
create policy ad_scrivi on public.app_dati for insert with check (auth.uid() is not null and (vis && public.parti_app() or kind = 'notifs'));
create policy ad_modifica on public.app_dati for update using (vis && public.parti_app()) with check (vis && public.parti_app() or kind = 'notifs');
create policy ad_cancella on public.app_dati for delete using (vis && public.parti_app()
  and kind not in ('crediti','pagFpm','ledger','log','attiv','avvisi','regolePerc','compExtra','ibanLog'));

-- Regole che valgono anche se qualcuno modifica l'app
create or replace function public.regole_app_dati() returns trigger
language plpgsql security definer set search_path = public as $$
declare adm boolean := public.sono_admin(); tit boolean := public.sono_titolare(); o jsonb := case when tg_op = 'UPDATE' then old.dati else '{}'::jsonb end; n jsonb := new.dati;
begin
  if adm then return new; end if;                                       -- FPM: nessun limite
  -- solo FPM
  if new.kind in ('costi','store','incassi','fpmset','rimossi') or (new.kind = 'payAcc' and new.id = 'fpm') then raise exception 'Solo FPM'; end if;
  if new.kind = 'payAcc' and new.id = 'clinia' and not tit then raise exception 'Solo Clinia'; end if;
  -- solo Clinia o FPM
  if new.kind in ('crediti','pagFpm','ledger','log','attiv','assegnazioni','modalita','regolePerc','compExtra','avvisi','banca','rettifiche','rimborsi','attrezzi','turniFissi','customDocs','pubblica','chiusure','entrate','expenses','pagDott','ibanLog','noShow')
     and not tit then raise exception 'Solo Clinia o FPM'; end if;
  -- pacchetti: Clinia registra, solo FPM attiva e decide le ore soggette a compenso
  if new.kind = 'crediti' then
    if n ->> 'stato' = 'confermata' and coalesce(o ->> 'stato', '') <> 'confermata' then raise exception 'Solo FPM attiva i pacchetti'; end if;
    if tg_op = 'UPDATE' and (n -> 'oreComp') is distinct from (o -> 'oreComp') and n ->> 'stato' = 'confermata' then raise exception 'Solo FPM cambia le ore soggette a compenso'; end if;
    if tg_op = 'UPDATE' and (n -> 'approvato') is distinct from (o -> 'approvato') then raise exception 'Solo FPM approva'; end if;
  end if;
  -- pagamenti: Clinia dichiara il bonifico, solo FPM lo conferma o lo rifiuta
  if new.kind = 'pagFpm' then
    if n ->> 'stato' <> 'disposto' then raise exception 'Solo FPM conferma i pagamenti'; end if;
    if tg_op = 'UPDATE' and o ->> 'stato' <> 'disposto' then raise exception 'Pagamento già chiuso'; end if;
  end if;
  -- registro compensi: solo aggiunte
  if new.kind = 'ledger' and tg_op = 'UPDATE' and n is distinct from o then raise exception 'Il registro compensi non si modifica'; end if;
  -- attivazione e approvazione del riepilogo: solo FPM
  if new.kind = 'attiv' and ((n -> 'attivataAt') is distinct from (o -> 'attivataAt') or (n -> 'modo') is distinct from (o -> 'modo')
     or (n #> '{excel,approvatoAt}') is distinct from (o #> '{excel,approvatoAt}')) then raise exception 'Solo FPM attiva Clinia'; end if;
  -- regole per i medici a percentuale: Clinia propone, FPM approva
  if new.kind = 'regolePerc' and n ->> 'stato' not in ('proposta') and (n ->> 'stato') is distinct from (o ->> 'stato') then raise exception 'Solo FPM approva le regole'; end if;
  -- accessi: un dottore può solo chiedere l'accesso; approvare spetta a Clinia o FPM
  if new.kind = 'accessi' and not tit and (n ->> 'stato' <> 'attesa' or lower(n ->> 'email') <> email_utente()) then raise exception 'Solo Clinia o FPM approvano gli accessi'; end if;
  -- stanze: ognuno prenota solo per sé (Marco per sé come titolare); nessuno occupa stanze a nome di altri
  if new.kind = 'rooms' and not (('spec:' || (n ->> 'doctorId')) = any(public.parti_app()) or (tit and n ->> 'doctorId' = 'marco-morelli')) then
    raise exception 'Si prenotano stanze solo per sé'; end if;
  new.aggiornato_il := now(); new.aggiornato_da := auth.uid();
  return new;
end $$;
drop trigger if exists regole_app_dati on public.app_dati;
create trigger regole_app_dati before insert or update on public.app_dati for each row execute function public.regole_app_dati();

-- Aggiornamenti in tempo reale (messaggi, notifiche, pacchetti) dove Supabase Realtime è disponibile
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'app_dati') then
    execute 'alter publication supabase_realtime add table public.app_dati';
  end if;
end $$;
