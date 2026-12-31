-- De bezoekcijfers staan achter een inlog op /mmanager/. De sleutel in het adres (0004) vervalt.
-- Het wachtwoord staat hier niet in: zonder wachtwoord_hash kan niemand inloggen. Instellen of herstellen (minimaal 12 tekens):
--   update statistiek_toegang set wachtwoord_hash = extensions.crypt('<wachtwoord>', extensions.gen_salt('bf', 12)), mislukt = 0;

alter table public.statistiek_toegang
  drop column sleutel,
  add column wachtwoord_hash text,
  add column mislukt integer not null default 0,
  add column mislukt_sinds timestamptz;

-- Van een sessie staat alleen de hash in de database; de code zelf staat in de cookie van wie inlogde.
create table public.statistiek_sessies (
  token_hash text primary key,
  verloopt timestamptz not null default now() + interval '30 days'
);
alter table public.statistiek_sessies enable row level security;

create or replace function public.statistiek_sessie_geldig(p_token text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from statistiek_sessies
    where token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex') and verloopt > now()
  );
$$;

-- Geeft 'ok', 'fout' of 'geblokkeerd'. Na 10 foute pogingen gaat het slot er een kwartier op.
create or replace function public.statistiek_controleer(p_wachtwoord text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  r statistiek_toegang;
begin
  -- De rij op slot: zo kunnen gelijktijdige pogingen de teller niet omzeilen.
  select * into r from statistiek_toegang for update;
  if r.mislukt_sinds < now() - interval '15 minutes' then
    r.mislukt := 0;
  end if;
  if r.mislukt >= 10 then
    return 'geblokkeerd';
  end if;
  if octet_length(p_wachtwoord) <= 72 and r.wachtwoord_hash = extensions.crypt(p_wachtwoord, r.wachtwoord_hash) then
    update statistiek_toegang set mislukt = 0, mislukt_sinds = null where enige;
    return 'ok';
  end if;
  update statistiek_toegang
    set mislukt = r.mislukt + 1, mislukt_sinds = case when r.mislukt = 0 then now() else r.mislukt_sinds end
    where enige;
  return 'fout';
end;
$$;

create or replace function public.statistiek_inloggen(p_wachtwoord text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text := statistiek_controleer(p_wachtwoord);
  v_token text;
begin
  if v_status <> 'ok' then
    return jsonb_build_object('status', v_status);
  end if;
  delete from statistiek_sessies where verloopt < now();
  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into statistiek_sessies (token_hash) values (encode(sha256(convert_to(v_token, 'UTF8')), 'hex'));
  return jsonb_build_object('status', 'ok', 'token', v_token);
end;
$$;

create or replace function public.statistiek_uitloggen(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from statistiek_sessies where token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
  return jsonb_build_object('status', 'ok');
end;
$$;

-- Nieuw wachtwoord: alleen ingelogd en met het huidige wachtwoord. Alle andere apparaten worden uitgelogd.
create or replace function public.statistiek_wachtwoord(p_token text, p_huidig text, p_nieuw text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text;
begin
  if not statistiek_sessie_geldig(p_token) then
    return jsonb_build_object('status', 'sessie');
  end if;
  if coalesce(length(p_nieuw), 0) < 12 or octet_length(p_nieuw) > 72 then
    return jsonb_build_object('status', 'lengte');
  end if;
  v_status := statistiek_controleer(p_huidig);
  if v_status = 'ok' then
    update statistiek_toegang set wachtwoord_hash = extensions.crypt(p_nieuw, extensions.gen_salt('bf', 12)) where enige;
    delete from statistiek_sessies where token_hash <> encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
  end if;
  return jsonb_build_object('status', v_status);
end;
$$;

-- Zelfde cijfers als in 0004, nu op de sessie in plaats van de sleutel.
drop function public.get_statistieken(text, integer, text);
create function public.get_statistieken(p_token text, p_dagen integer, p_pad text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with periode as (
    select * from metingen
    where dag > (now() at time zone 'Europe/Amsterdam')::date - least(greatest(p_dagen, 1), 730)
      and (p_pad is null or pad = p_pad)
  ), paginas as (
    select pad,
      coalesce(sum(aantal) filter (where soort = 'bezoek'), 0) as bezoeken,
      coalesce(sum(aantal) filter (where soort = 'scroll' and label = '25'), 0) as s25,
      coalesce(sum(aantal) filter (where soort = 'scroll' and label = '50'), 0) as s50,
      coalesce(sum(aantal) filter (where soort = 'scroll' and label = '75'), 0) as s75,
      coalesce(sum(aantal) filter (where soort = 'scroll' and label = '100'), 0) as s100,
      coalesce(sum(aantal) filter (where soort = 'klik'), 0) as kliks
    from periode group by pad
  ), kliks as (
    -- Een link met wisselende tekst (bijvoorbeeld een prijs) telt als één link; de meest geklikte tekst wint.
    select plek, max(doel) as doel, (array_agg(label order by aantal desc))[1] as label, sum(aantal) as aantal
    from (select plek, label, doel, sum(aantal) as aantal from periode where soort = 'klik' group by plek, label, doel) t
    group by plek, case when doel = '' then 'knop ' || label else doel end
    order by sum(aantal) desc, max(doel) limit 50
  )
  select jsonb_build_object(
    'sinds', (select min(dag) from metingen),
    'paginas', coalesce((select jsonb_agg(p order by p.bezoeken desc, p.pad) from paginas p), '[]'::jsonb),
    'kliks', coalesce((select jsonb_agg(k order by k.aantal desc, k.doel) from kliks k), '[]'::jsonb)
  )
  where statistiek_sessie_geldig(p_token);
$$;

-- Supabase geeft anon en authenticated standaard rechten op nieuwe functies; de twee hulpfuncties zijn alleen voor intern gebruik.
revoke all on function public.statistiek_controleer(text) from public, anon, authenticated;
revoke all on function public.statistiek_sessie_geldig(text) from public, anon, authenticated;
revoke all on function public.statistiek_inloggen(text) from public;
revoke all on function public.statistiek_uitloggen(text) from public;
revoke all on function public.statistiek_wachtwoord(text, text, text) from public;
revoke all on function public.get_statistieken(text, integer, text) from public;
grant execute on function public.statistiek_inloggen(text) to anon;
grant execute on function public.statistiek_uitloggen(text) to anon;
grant execute on function public.statistiek_wachtwoord(text, text, text) to anon;
grant execute on function public.get_statistieken(text, integer, text) to anon;
