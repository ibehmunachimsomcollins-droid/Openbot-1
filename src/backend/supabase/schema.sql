-- Experimental schema for OpenBot Supabase storage migration (lab)
-- Run this in the Supabase SQL editor of the Grok 2.3 project.

create table if not exists public.openbot_agent_metadata (
  id text primary key,
  name text not null,
  title text,
  description text,
  provider text,
  model text,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists openbot_agent_metadata_updated_at_idx
  on public.openbot_agent_metadata (updated_at desc);

-- Optional: enable RLS later. For a private single-user lab host,
-- service role on the server may be used carefully.
-- alter table public.openbot_agent_metadata enable row level security;
