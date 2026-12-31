-- Bezoekcijfers zonder bezoekers: alleen tellers per dag, pagina en handeling.
-- Er staat bewust geen IP-adres, apparaat, sessie, bezoeker-ID of tijdstip in, dus niets is naar een persoon te herleiden.
-- Zelfde opzet als 0001: tabellen dicht met RLS, de site schrijft en leest alleen via de twee functies hieronder.

create table public.metingen (
  dag date not null,
  pad text not null,
  soort text not null check (soort in ('bezoek', 'scroll', 'klik')),
  plek text not null default '',   -- klik: waar op de pagina (Menu, Pagina, Footer, ...)
  label text not null default '',  -- klik: tekst van de knop of link; scroll: 25, 50, 75 of 100
  doel text not null default '',   -- klik: waar de link heen gaat
  aantal integer not null default 0,
  primary key (dag, pad, soort, plek, label, doel)
);
alter table public.metingen enable row level security;

-- Sleutel in de link naar /statistieken/. Intrekken: update statistiek_toegang set sleutel = encode(extensions.gen_random_bytes(24), 'hex');
create table public.statistiek_toegang (
  enige boolean primary key default true check (enige),
  sleutel text not null default encode(extensions.gen_random_bytes(24), 'hex')
);
alter table public.statistiek_toegang enable row level security;
insert into public.statistiek_toegang default values;

create or replace function public.submit_meting(p_pad text, p_bezoek boolean, p_scroll integer[], p_kliks jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_dag date := (now() at time zone 'Europe/Amsterdam')::date;
begin
  if p_pad is null or length(p_pad) > 120 or p_pad !~ '^/([a-z0-9-]+/)*$' then
    raise exception 'invalid path';
  end if;
  if jsonb_typeof(p_kliks) is distinct from 'array' or jsonb_array_length(p_kliks) > 50 then
    raise exception 'invalid clicks';
  end if;
  -- Rem op misbruik: een normale dag blijft hier ver onder.
  if (select count(*) from metingen where dag = v_dag) >= 10000 then
    raise exception 'rate limit';
  end if;

  -- Vaste volgorde, zodat gelijktijdige verzoeken elkaar niet blokkeren.
  insert into metingen as m (dag, pad, soort, plek, label, doel, aantal)
  select v_dag, p_pad, r.soort, r.plek, r.label, r.doel, count(*)
  from (
    select 'bezoek' as soort, '' as plek, '' as label, '' as doel where p_bezoek
    union all
    select 'scroll', '', s::text, '' from (select distinct unnest(p_scroll) as s) d where s in (25, 50, 75, 100)
    union all
    select 'klik', left(coalesce(k ->> 'plek', ''), 40), left(coalesce(k ->> 'label', ''), 80), left(coalesce(k ->> 'doel', ''), 200)
    from jsonb_array_elements(p_kliks) k
  ) r
  group by r.soort, r.plek, r.label, r.doel
  order by r.soort, r.plek, r.label, r.doel
  on conflict (dag, pad, soort, plek, label, doel) do update set aantal = m.aantal + excluded.aantal;

  return jsonb_build_object('ok', true);
end;
$$;

-- p_pad leeg: alle pagina's en de meest gebruikte kliks. Met p_pad: alleen die pagina.
create or replace function public.get_statistieken(p_sleutel text, p_dagen integer, p_pad text)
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
  where exists (select 1 from statistiek_toegang where sleutel = p_sleutel);
$$;

revoke all on function public.submit_meting(text, boolean, integer[], jsonb) from public;
revoke all on function public.get_statistieken(text, integer, text) from public;
grant execute on function public.submit_meting(text, boolean, integer[], jsonb) to anon, authenticated;
grant execute on function public.get_statistieken(text, integer, text) to anon, authenticated;
