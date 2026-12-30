export const SCHEMA = `
create table if not exists people (id uuid primary key default gen_random_uuid(), handle text not null unique, name text not null, pass text not null, owner boolean not null default false, created timestamptz not null default now());
create unique index if not exists one_owner on people (owner) where owner;
create table if not exists sessions (token text primary key, person uuid not null references people on delete cascade, created timestamptz not null default now(), seen timestamptz not null default now());
create index if not exists sessions_person on sessions (person);
create table if not exists invites (id uuid primary key default gen_random_uuid(), code text not null unique, label text not null default '', resets uuid references people on delete cascade, expires timestamptz not null, used timestamptz, created timestamptz not null default now());
create table if not exists docs (person uuid primary key references people on delete cascade, rev integer not null, body jsonb not null, updated timestamptz not null default now());
create table if not exists hits (key text not null, at timestamptz not null default now());
create index if not exists hits_key on hits (key, at);
`;
