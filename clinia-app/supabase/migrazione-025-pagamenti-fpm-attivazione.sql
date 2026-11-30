-- =====================================================================
-- CLINIA APP · Migrazione 025 (30/11/2026) — Modulo 52 — DA APPLICARE SOLO DOPO L'OK DI FPM
--   · Compenso FPM: 1,50 € per ora di pacchetto del contratto. Contatore = compensi maturati − pagamenti confermati.
--   · Un pacchetto registrato da Clinia resta "in attesa di pagamento" finché il contatore non lo copre (FIFO) e FPM conferma.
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

-- Pagamenti di Clinia a FPM (un bonifico per tutto il contatore, codice univoco in causale)
create table if not exists public.pagamenti_fpm (
  id             uuid primary key default gen_random_uuid(),
  codice         text not null unique,       -- es. CLINIA-FPM-2026-0001: la stessa conferma non si registra due volte
  importo        numeric(10,2) not null check (importo > 0),
  data_pagamento date not null,
  metodo         text not null check (metodo in ('istantaneo','ordinario','altro_conto','altro','api')),
  riferimento    text,                       -- TRN / CRO
  iban_beneficiario text not null,           -- fotografia dell'IBAN FPM al momento del pagamento
  stato          text not null default 'disposto' check (stato in ('disposto','ricevuto','alternativo','parziale','rifiutato')),
  allegato_path  text,
  note_fpm       text,
  creato_da      uuid default auth.uid(),
  creato_il      timestamptz not null default now(),
  confermato_da  uuid,
  confermato_il  timestamptz
);
create unique index if not exists pagamenti_fpm_rif on public.pagamenti_fpm (riferimento) where riferimento is not null and stato <> 'rifiutato';
create unique index if not exists pagamenti_fpm_un_disposto on public.pagamenti_fpm ((true)) where stato = 'disposto';  -- un solo bonifico in attesa alla volta
alter table public.pagamenti_fpm enable row level security;
drop policy if exists pf_vedi on public.pagamenti_fpm;
drop policy if exists pf_disponi on public.pagamenti_fpm;
create policy pf_vedi on public.pagamenti_fpm for select using (public.sono_admin() or public.sono_titolare());
create policy pf_disponi on public.pagamenti_fpm for insert with check (public.sono_titolare() and stato = 'disposto');
-- nessuna policy di update/delete: conferme e rifiuti passano solo dalle funzioni di FPM

-- Stato di attivazione dell'area Clinia (una sola riga)
create table if not exists public.attivazione_clinia (
  id boolean primary key default true check (id),
  attiva boolean not null default false,
  modo text check (modo in ('banca','conferma_fpm')),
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

-- Contatore FPM (compensi maturati meno pagamenti confermati)
create or replace function public.contatore_fpm() returns numeric language sql stable security definer set search_path = public as $$
  select greatest(0, coalesce((select sum(round(coalesce(ore_compenso, ore) * coalesce(tariffa, 1.50), 2)) from crediti_ore where stato in ('attesa_pagamento','confermata')), 0)
       - coalesce((select sum(importo) from pagamenti_fpm where stato in ('ricevuto','alternativo','parziale')), 0))
$$;
-- Conferma di FPM: una sola volta per codice; i pacchetti si attivano solo se coperti per intero (dal più vecchio)
create or replace function public.conferma_pagamento_fpm(p_id uuid, p_ricevuto numeric, p_alternativo boolean default false)
returns text language plpgsql security definer set search_path = public as $$
declare p record; prima numeric; resto numeric; c record; attivati int := 0;
begin
  if not public.sono_admin() then raise exception 'Solo FPM può confermare i pagamenti'; end if;
  select * into p from pagamenti_fpm where id = p_id for update;
  if not found then raise exception 'Pagamento inesistente'; end if;
  if p.stato in ('ricevuto','alternativo','parziale') then return 'già confermato'; end if;
  if p.stato = 'rifiutato' then raise exception 'Pagamento chiuso: registrane uno nuovo'; end if;
  prima := contatore_fpm();
  update pagamenti_fpm set stato = case when p_ricevuto + 0.005 < prima then 'parziale' when p_alternativo then 'alternativo' else 'ricevuto' end,
    importo = p_ricevuto, confermato_da = auth.uid(), confermato_il = now() where id = p_id;
  resto := coalesce((select sum(importo) from pagamenti_fpm where stato in ('ricevuto','alternativo','parziale')), 0);
  for c in select id, stato, round(coalesce(ore_compenso, ore) * coalesce(tariffa, 1.50), 2) as dovuto
           from crediti_ore where stato in ('attesa_pagamento','confermata') order by creato_il, id loop
    if resto + 0.005 >= c.dovuto then
      resto := resto - c.dovuto;
      if c.stato = 'attesa_pagamento' then update crediti_ore set stato = 'confermata', confermato_il = now() where id = c.id; attivati := attivati + 1; end if;
    else resto := 0; end if;
  end loop;
  if (select riepilogo_approvato from attivazione_clinia) and not exists (select 1 from crediti_ore where origine = 'excel' and stato = 'attesa_pagamento') then
    update attivazione_clinia set attiva = true, modo = coalesce(modo, 'conferma_fpm'), attivata_il = coalesce(attivata_il, now()), aggiornata_il = now();
  end if;
  return case when p_ricevuto + 0.005 < prima then 'parziale' else 'confermato' end || ' · pacchetti attivati: ' || attivati;
end $$;
revoke all on function public.conferma_pagamento_fpm(uuid, numeric, boolean) from public;
grant execute on function public.conferma_pagamento_fpm(uuid, numeric, boolean) to authenticated;
create or replace function public.rifiuta_pagamento_fpm(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.sono_admin() then raise exception 'Solo FPM'; end if;
  update pagamenti_fpm set stato = 'rifiutato', confermato_da = auth.uid(), confermato_il = now() where id = p_id and stato = 'disposto';
end $$;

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
