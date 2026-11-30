-- =====================================================================
-- CLINIA APP · Migrazione 025 (30/11/2026) — Modulo 52 — DA APPLICARE SOLO DOPO L'OK DI FPM
--   · Un pacchetto registrato da Clinia resta "in attesa di pagamento" finché FPM non conferma il compenso.
--   · Solo FPM (admin) conferma i pagamenti e sblocca Clinia: regole nel database, non solo nell'app.
--   · Niente doppie conferme, niente doppie attivazioni, niente cancellazioni dei pagamenti.
--   · Richiede la migrazione 024 (tariffa nel pacchetto).
-- © 2026 FPM WebDesignTech – Francesco Paolo Morelli. Tutti i diritti riservati.
-- =====================================================================

-- Stati del pacchetto: richiesta, attesa_pagamento, confermata (attivo), sospesa, rifiutata, annullato
alter table public.crediti_ore drop constraint if exists crediti_ore_stato_check;
alter table public.crediti_ore add constraint crediti_ore_stato_check
  check (stato in ('richiesta','attesa_pagamento','confermata','sospesa','rifiutata','annullato'));
alter table public.crediti_ore add column if not exists ore_compenso numeric(7,2);   -- ore soggette al compenso FPM (approvate da FPM)
alter table public.crediti_ore add column if not exists origine text not null default 'app' check (origine in ('app','excel','fpm'));
alter table public.crediti_ore drop constraint if exists crediti_ore_inserito_da_check;
alter table public.crediti_ore add constraint crediti_ore_inserito_da_check check (inserito_da in ('clinia','fpm','excel'));

-- Clinia può solo REGISTRARE pacchetti in attesa di pagamento: l'attivazione la fa il server dopo la conferma di FPM
drop policy if exists crediti_clinia on public.crediti_ore;
create policy crediti_clinia on public.crediti_ore for insert
  with check (public.sono_titolare() and stato in ('richiesta','attesa_pagamento'));

-- Pagamenti di Clinia a FPM
create table if not exists public.pagamenti_fpm (
  id             uuid primary key default gen_random_uuid(),
  numero         bigint generated always as identity,
  tipo           text not null check (tipo in ('iniziale','pacchetti')),
  crediti        uuid[] not null default '{}',
  dovuto         numeric(10,2) not null check (dovuto >= 0),
  importo        numeric(10,2) not null check (importo > 0),
  data_pagamento date not null,
  metodo         text not null check (metodo in ('istantaneo_app','istantaneo_manuale','ordinario','altro_conto','altro')),
  riferimento    text,                       -- TRN / CRO
  causale        text,
  iban_beneficiario text not null,           -- fotografia dell'IBAN FPM al momento del pagamento
  stato          text not null default 'disposto' check (stato in ('disposto','in_elaborazione','ricevuto','alternativo_confermato','parziale','rifiutato','fallito')),
  allegato_path  text,
  note_fpm       text,
  creato_da      uuid default auth.uid(),
  creato_il      timestamptz not null default now(),
  confermato_da  uuid,
  confermato_il  timestamptz
);
create unique index if not exists pagamenti_fpm_rif on public.pagamenti_fpm (riferimento) where riferimento is not null and stato not in ('rifiutato','fallito');
alter table public.pagamenti_fpm enable row level security;
drop policy if exists pf_vedi on public.pagamenti_fpm;
drop policy if exists pf_disponi on public.pagamenti_fpm;
create policy pf_vedi on public.pagamenti_fpm for select using (public.sono_admin() or public.sono_titolare());
create policy pf_disponi on public.pagamenti_fpm for insert with check (public.sono_titolare() and stato = 'disposto');
-- nessuna policy di update/delete: le conferme passano solo dalla funzione qui sotto

-- Stato di attivazione dell'area Clinia (una sola riga)
create table if not exists public.attivazione_clinia (
  id boolean primary key default true check (id),
  attiva boolean not null default false,
  modo text check (modo in ('banca','straordinaria')),
  riepilogo_approvato boolean not null default false,
  attivata_il timestamptz,
  aggiornata_il timestamptz not null default now()
);
insert into public.attivazione_clinia (id) values (true) on conflict do nothing;
alter table public.attivazione_clinia enable row level security;
drop policy if exists ac_vedi on public.attivazione_clinia;
drop policy if exists ac_fpm on public.attivazione_clinia;
create policy ac_vedi on public.attivazione_clinia for select using (true);
create policy ac_fpm on public.attivazione_clinia for all using (public.sono_admin()) with check (public.sono_admin());
create or replace function public.clinia_attiva() returns boolean language sql stable as $$ select coalesce((select attiva from attivazione_clinia),false) $$;

-- Conferma di FPM: una sola volta per pagamento; attiva solo i pacchetti saldati per intero
create or replace function public.conferma_pagamento_fpm(p_id uuid, p_ricevuto numeric, p_alternativo boolean default false)
returns text language plpgsql security definer set search_path = public as $$
declare p record; tot numeric;
begin
  if not public.sono_admin() then raise exception 'Solo FPM può confermare i pagamenti'; end if;
  select * into p from pagamenti_fpm where id = p_id for update;
  if not found then raise exception 'Pagamento inesistente'; end if;
  if p.stato in ('ricevuto','alternativo_confermato') then return 'già confermato'; end if;   -- niente doppie conferme
  if p.stato in ('rifiutato','fallito') then raise exception 'Pagamento chiuso: registrane uno nuovo'; end if;
  select coalesce(sum(round(coalesce(c.ore_compenso, c.ore) * coalesce(c.tariffa, 1.50), 2)), 0) into tot
    from crediti_ore c where c.id = any(p.crediti) and c.stato = 'attesa_pagamento';
  if p_ricevuto + 0.005 < tot then
    update pagamenti_fpm set stato = 'parziale', importo = p_ricevuto, confermato_da = auth.uid(), confermato_il = now() where id = p_id;
    return 'parziale';
  end if;
  update pagamenti_fpm set stato = case when p_alternativo then 'alternativo_confermato' else 'ricevuto' end,
    importo = p_ricevuto, confermato_da = auth.uid(), confermato_il = now() where id = p_id;
  update crediti_ore set stato = 'confermata', confermato_il = now() where id = any(p.crediti) and stato = 'attesa_pagamento';
  if p.tipo = 'iniziale' then
    update attivazione_clinia set attiva = true, modo = case when p_alternativo then 'straordinaria' else 'banca' end,
      attivata_il = now(), aggiornata_il = now();
  end if;
  return 'confermato';
end $$;
revoke all on function public.conferma_pagamento_fpm(uuid, numeric, boolean) from public;
grant execute on function public.conferma_pagamento_fpm(uuid, numeric, boolean) to authenticated;

-- Le stanze si prenotano solo con l'area Clinia attiva (FPM e Clinia stessa esclusi dal blocco delle sue prove)
create or replace function public.blocco_prenotazioni_clinia() returns trigger language plpgsql as $$
begin
  if not public.clinia_attiva() and not public.sono_admin() then
    raise exception 'Clinia non è ancora attiva: completa il pagamento iniziale dei compensi FPM';
  end if;
  return new;
end $$;
do $$ begin
  if to_regclass('public.room_bookings') is not null then
    execute 'drop trigger if exists blocco_clinia on public.room_bookings';
    execute 'create trigger blocco_clinia before insert on public.room_bookings for each row execute function public.blocco_prenotazioni_clinia()';
  end if;
end $$;
