-- Downloads van whitepapers (lead magnets). Zelfde opzet als 0001: tabel dicht met RLS,
-- schrijven alleen via de security-definer-functie submit_download.

create table public.downloads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  document text not null,
  role text,
  locations integer,
  source_url text
);
create index downloads_lead_idx on public.downloads (lead_id);
create index downloads_created_idx on public.downloads (created_at desc);
alter table public.downloads enable row level security;

create or replace function public.submit_download(p_lead jsonb, p_document text, p_meta jsonb, p_source text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(p_lead ->> 'email'));
  v_lead uuid;
  v_id uuid;
begin
  if v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]{2,}$' then
    raise exception 'invalid email';
  end if;
  if coalesce(trim(p_lead ->> 'name'), '') = '' or coalesce(trim(p_lead ->> 'company'), '') = '' then
    raise exception 'missing fields';
  end if;
  if p_document !~ '^[a-z0-9-]{3,80}$' then
    raise exception 'invalid document';
  end if;
  if (select count(*) from downloads d join leads l on l.id = d.lead_id
      where lower(l.email) = v_email and d.created_at > now() - interval '1 hour') >= 10 then
    raise exception 'rate limit';
  end if;
  if (select count(*) from downloads where created_at > now() - interval '1 minute') >= 30 then
    raise exception 'rate limit';
  end if;

  insert into leads (name, company, email, phone, notes, marketing_consent)
  values (
    left(p_lead ->> 'name', 100), left(p_lead ->> 'company', 120), v_email,
    nullif(left(p_lead ->> 'phone', 40), ''), null,
    coalesce((p_lead ->> 'marketing')::boolean, false)
  )
  returning id into v_lead;

  insert into downloads (lead_id, document, role, locations, source_url)
  values (
    v_lead, p_document, nullif(left(p_meta ->> 'role', 60), ''),
    case when (p_meta ->> 'locations') ~ '^[0-9]{1,5}$' then (p_meta ->> 'locations')::integer end,
    left(p_source, 300)
  )
  returning id into v_id;

  return jsonb_build_object('id', v_id);
end;
$$;

revoke all on function public.submit_download(jsonb, text, jsonb, text) from public;
grant execute on function public.submit_download(jsonb, text, jsonb, text) to anon, authenticated;
