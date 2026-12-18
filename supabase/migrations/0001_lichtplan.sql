-- Lampenwijzer lichtplan-tool: leads, lichtplannen en plattegronden.
-- De website gebruikt alleen de publishable (anon) key. De tabellen zijn met RLS volledig dicht;
-- de site schrijft en leest uitsluitend via de twee security-definer-functies hieronder.

create extension if not exists pgcrypto;

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  company text not null,
  email text not null,
  phone text,
  notes text,
  marketing_consent boolean not null default false,
  privacy_accepted_at timestamptz not null default now()
);
create index leads_email_idx on public.leads (lower(email));

create table public.lichtplannen (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  access_token text not null default encode(extensions.gen_random_bytes(24), 'hex'),
  status text not null default 'nieuw'
    check (status in ('nieuw', 'in behandeling', 'offerte verstuurd', 'gewonnen', 'verloren')),
  input jsonb not null,
  plan jsonb not null,
  floorplan_path text,
  total_fixtures integer,
  price_excl numeric(12, 2),
  source_url text
);
create index lichtplannen_lead_idx on public.lichtplannen (lead_id);
create index lichtplannen_created_idx on public.lichtplannen (created_at desc);

alter table public.leads enable row level security;
alter table public.lichtplannen enable row level security;
-- Bewust geen policies: anon en authenticated hebben geen directe toegang tot de tabellen.

create or replace function public.submit_lichtplan(
  p_lead jsonb, p_input jsonb, p_plan jsonb, p_floorplan_path text, p_source text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(p_lead ->> 'email'));
  v_lead uuid;
  v_id uuid;
  v_token text;
begin
  if v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]{2,}$' then
    raise exception 'invalid email';
  end if;
  if coalesce(trim(p_lead ->> 'name'), '') = '' or coalesce(trim(p_lead ->> 'company'), '') = '' then
    raise exception 'missing fields';
  end if;
  if octet_length(p_input::text) > 500000 or octet_length(p_plan::text) > 1500000 then
    raise exception 'too large';
  end if;
  -- Eenvoudige rem op misbruik: per e-mailadres en voor de hele site.
  if (select count(*) from lichtplannen lp join leads l on l.id = lp.lead_id
      where lower(l.email) = v_email and lp.created_at > now() - interval '1 hour') >= 10 then
    raise exception 'rate limit';
  end if;
  if (select count(*) from lichtplannen where created_at > now() - interval '1 minute') >= 30 then
    raise exception 'rate limit';
  end if;

  insert into leads (name, company, email, phone, notes, marketing_consent)
  values (
    left(p_lead ->> 'name', 100), left(p_lead ->> 'company', 120), v_email,
    nullif(left(p_lead ->> 'phone', 40), ''), nullif(left(p_lead ->> 'notes', 2000), ''),
    coalesce((p_lead ->> 'marketing')::boolean, false)
  )
  returning id into v_lead;

  insert into lichtplannen (lead_id, input, plan, floorplan_path, total_fixtures, price_excl, source_url)
  values (
    v_lead, p_input, p_plan, left(p_floorplan_path, 300),
    (p_plan -> 'totals' ->> 'fixtures')::integer, (p_plan -> 'totals' ->> 'priceExcl')::numeric,
    left(p_source, 300)
  )
  returning id, access_token into v_id, v_token;

  return jsonb_build_object('id', v_id, 'token', v_token);
end;
$$;

create or replace function public.get_lichtplan(p_id uuid, p_token text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'id', lp.id, 'created_at', lp.created_at, 'status', lp.status,
    'company', l.company, 'name', l.name, 'input', lp.input, 'plan', lp.plan
  )
  from lichtplannen lp join leads l on l.id = lp.lead_id
  where lp.id = p_id and lp.access_token = p_token;
$$;

revoke all on function public.submit_lichtplan(jsonb, jsonb, jsonb, text, text) from public;
revoke all on function public.get_lichtplan(uuid, text) from public;
grant execute on function public.submit_lichtplan(jsonb, jsonb, jsonb, text, text) to anon, authenticated;
grant execute on function public.get_lichtplan(uuid, text) to anon, authenticated;

-- Plattegronden: privé bucket; de site mag alleen uploaden, niet lezen of overschrijven.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('plattegronden', 'plattegronden', false, 5242880, array['image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "plattegronden: alleen uploaden"
  on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'plattegronden');
