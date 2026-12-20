-- Aanvraag "lichtplan op maat" (buiten, sport, stal): lead met toelichting, gelogd in downloads als 'maatwerk-<onderwerp>'.
create or replace function public.submit_aanvraag(p_lead jsonb, p_topic text, p_source text)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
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
  if p_topic !~ '^[a-z0-9-]{3,80}$' then
    raise exception 'invalid topic';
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
    nullif(left(p_lead ->> 'phone', 40), ''), nullif(left(p_lead ->> 'notes', 3000), ''),
    coalesce((p_lead ->> 'marketing')::boolean, false)
  )
  returning id into v_lead;

  insert into downloads (lead_id, document, role, locations, source_url)
  values (v_lead, 'maatwerk-' || p_topic, null, null, left(p_source, 300))
  returning id into v_id;

  return jsonb_build_object('id', v_id);
end;
$function$;

revoke all on function public.submit_aanvraag(jsonb, text, text) from public;
grant execute on function public.submit_aanvraag(jsonb, text, text) to anon;
