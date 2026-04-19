create extension if not exists pgcrypto with schema extensions;

create schema if not exists app628_inklet;

create table if not exists app628_inklet.notes (
  id uuid primary key default extensions.gen_random_uuid(),
  created_by uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null default 'Untitled note',
  content text not null default '',
  is_shared boolean not null default false,
  share_token uuid,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint notes_share_state_check check (
    (is_shared = true and share_token is not null)
    or
    (is_shared = false and share_token is null)
  )
);

create unique index if not exists notes_share_token_uidx
  on app628_inklet.notes (share_token)
  where share_token is not null;

create index if not exists notes_owner_updated_idx
  on app628_inklet.notes (created_by, updated_at desc);

create or replace function app628_inklet.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists set_notes_updated_at on app628_inklet.notes;

create trigger set_notes_updated_at
before update on app628_inklet.notes
for each row
execute function app628_inklet.touch_updated_at();

create or replace function app628_inklet.public_note(p_share_token text)
returns table (
  id uuid,
  title text,
  content text,
  updated_at timestamptz
)
language sql
security definer
set search_path = app628_inklet, public, extensions
as $$
  select
    notes.id,
    notes.title,
    notes.content,
    notes.updated_at
  from app628_inklet.notes
  where notes.is_shared = true
    and notes.share_token is not null
    and notes.share_token::text = trim(p_share_token)
  limit 1;
$$;

grant usage on schema app628_inklet to anon, authenticated, service_role;
grant select, insert, update, delete on app628_inklet.notes to authenticated;
grant execute on function app628_inklet.public_note(text) to anon, authenticated;