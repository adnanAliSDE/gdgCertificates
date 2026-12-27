create extension if not exists pgcrypto;

create table if not exists public.volunteers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  email text not null unique check (email = lower(email)),
  created_at timestamptz not null default now()
);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  volunteer_id uuid not null references public.volunteers(id) on delete restrict,
  event_name text not null default 'GDG DevFest Jammu 2026',
  certificate_type text not null default 'Volunteer',
  issued_at timestamptz not null default timestamptz '2026-12-27 00:00:00+05:30',
  revoked_at timestamptz,
  unique (volunteer_id, event_name, certificate_type)
);

create index if not exists volunteers_email_idx on public.volunteers(email);
create index if not exists certificates_volunteer_id_idx on public.certificates(volunteer_id);

alter table public.volunteers enable row level security;
alter table public.certificates enable row level security;
-- Public clients cannot read or mutate these tables. Edge Functions use the service role.
revoke all on table public.volunteers from anon, authenticated;
revoke all on table public.certificates from anon, authenticated;

create policy "deny anonymous volunteer access" on public.volunteers
  for all to anon, authenticated
  using (false)
  with check (false);

create policy "deny anonymous certificate access" on public.certificates
  for all to anon, authenticated
  using (false)
  with check (false);
