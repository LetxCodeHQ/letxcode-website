-- LetxCode enquiries (website 1.1.0)
-- The "Start a project" form on letxcode.netlify.app saves here instead of in Netlify Forms, so no monthly form limit
-- can ever pause the sites on the Netlify account. It lives in the TimeMaster Supabase project under its own lx_ names
-- and touches nothing of TimeMaster's.
--
-- What it makes:
--   lx_enquiries        every enquiry (nobody can read it from the internet; you see it in Table Editor)
--   lx_config           private settings: the address that sends you the email alert
--   lx_submit_enquiry() the only way in from the website: checks every field, refuses floods, saves, sends the alert
--   lx_notify_to(url)   sets where the email alert goes (the LetxCode Enquiries Apps Script)
-- Safe to run more than once.

create table if not exists public.lx_enquiries (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  topic        text not null,
  name         text not null,
  organisation text,
  problem      text not null,
  deadline     text,
  budget       text,
  phone        text,
  email        text,
  status       text not null default 'new' check (status in ('new', 'replied', 'quoted', 'won', 'lost', 'spam')),
  notes        text,
  constraint lx_enquiries_reach check (coalesce(phone, '') <> '' or coalesce(email, '') <> '')
);
create index if not exists lx_enquiries_created on public.lx_enquiries (created_at desc);
alter table public.lx_enquiries enable row level security;
revoke all on public.lx_enquiries from anon, authenticated;

create table if not exists public.lx_config (key text primary key, value text not null);
alter table public.lx_config enable row level security;
revoke all on public.lx_config from anon, authenticated;

create or replace function public.lx_submit_enquiry(p jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_topic text := left(btrim(coalesce(p->>'topic', '')), 40);
  v_name  text := left(btrim(coalesce(p->>'name', '')), 80);
  v_org   text := nullif(left(btrim(coalesce(p->>'organisation', '')), 120), '');
  v_prob  text := left(btrim(coalesce(p->>'problem', '')), 3000);
  v_dead  text := nullif(left(btrim(coalesce(p->>'deadline', '')), 80), '');
  v_budg  text := nullif(left(btrim(coalesce(p->>'budget', '')), 40), '');
  v_phone text := nullif(left(regexp_replace(coalesce(p->>'phone', ''), '[^0-9+ ]', '', 'g'), 30), '');
  v_email text := nullif(lower(left(btrim(coalesce(p->>'email', '')), 120)), '');
  v_url   text;
  v_id    bigint;
begin
  -- The hidden box only robots fill in: answer as if saved, keep nothing.
  if coalesce(p->>'company_website', '') <> '' then return jsonb_build_object('ok', true); end if;
  if v_topic not in ('New software', 'Fix or finish software', 'Website', 'Join the team') then v_topic := 'New software'; end if;
  if v_name = '' then raise exception 'Please write your name.' using errcode = '22023'; end if;
  if length(v_prob) < 5 then raise exception 'Please tell us a little about the problem.' using errcode = '22023'; end if;
  if v_email is not null and v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'That email address does not look right.' using errcode = '22023'; end if;
  if v_phone is null and v_email is null then raise exception 'Give a WhatsApp number or an email, so we can reply.' using errcode = '22023'; end if;
  -- Floods: at most 30 enquiries an hour in all, and 3 an hour from one number or address.
  if (select count(*) from lx_enquiries where created_at > now() - interval '1 hour') >= 30
     or (select count(*) from lx_enquiries where created_at > now() - interval '1 hour'
           and ((v_phone is not null and phone = v_phone) or (v_email is not null and email = v_email))) >= 3 then
    raise exception 'We have had many messages just now. Please WhatsApp us instead.' using errcode = '22023';
  end if;

  insert into lx_enquiries (topic, name, organisation, problem, deadline, budget, phone, email)
  values (v_topic, v_name, v_org, v_prob, v_dead, v_budg, v_phone, v_email)
  returning id into v_id;

  -- The email alert, sent by the LetxCode Enquiries Apps Script. The enquiry is already saved even if this fails.
  select value into v_url from lx_config where key = 'notify_url';
  if v_url is not null then
    begin
      perform net.http_post(
        url := v_url,
        body := jsonb_build_object('ref', v_id, 'topic', v_topic, 'name', v_name, 'organisation', v_org, 'problem', v_prob,
                                   'deadline', v_dead, 'budget', v_budg, 'phone', v_phone, 'email', v_email),
        headers := '{"Content-Type": "application/json"}'::jsonb);
    exception when others then null;
    end;
  end if;
  return jsonb_build_object('ok', true, 'ref', v_id);
end $$;

revoke all on function public.lx_submit_enquiry(jsonb) from public;
grant execute on function public.lx_submit_enquiry(jsonb) to anon, authenticated;

create or replace function public.lx_notify_to(p_url text)
returns text
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_url !~ '^https://script\.google\.com/macros/s/[A-Za-z0-9_-]+/exec$' then
    raise exception 'That is not an Apps Script web app address (https://script.google.com/macros/s/.../exec).';
  end if;
  insert into lx_config (key, value) values ('notify_url', p_url)
  on conflict (key) do update set value = excluded.value;
  return 'Email alerts for LetxCode enquiries now go through ' || left(p_url, 48) || '...';
end $$;
revoke all on function public.lx_notify_to(text) from public, anon, authenticated;

comment on table public.lx_enquiries is 'LetxCode website: Start a project enquiries. Set status as you go: new, replied, quoted, won, lost, spam.';
select 'LetxCode enquiries are ready' as result;

-- ── 27 December 2026 (website 2.1.0) ──
-- The form now saves to LetxCode's own database (repository Join-LetxCode), where the desk reads and answers. The function above stays for phones that
-- still hold the old page: it saves here and passes the request on to LetxCode's database. Migration: letxcode_enquiries_pass_on_to_the_letxcode_database.
