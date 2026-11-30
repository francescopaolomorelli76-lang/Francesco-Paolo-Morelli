-- CLINIA APP · Migrazione 028 (01/12/2026): e-mail reale della direzione di Clinia (Marco).
insert into public.ruoli_riservati (email, ruolo) values ('cliniasrl@gmail.com', 'titolare') on conflict (email) do update set ruolo = 'titolare';
delete from public.ruoli_riservati where email = 'titolare@cliniamatera.it';
