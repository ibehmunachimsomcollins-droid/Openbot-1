# Supabase Storage Migration Plan (Openbot-1 lab)

## Goal
Replace (or gradually replace) local `/data` + SQLite storage with the user's Supabase project so the app can run without expensive persistent disks on Render/free tiers.

## Reality
OpenBot was designed as local-first:
- Main app state lives in SQLite (`openbot.db` at `{userDataPath}/openbot.db`)
- Agent shared tables use `node:sqlite` (see `src/backend/agent-data/`)
- Agent workspaces are real folders on disk
- Encryption/keyring and browser data also live on the filesystem

A full replacement is a large change. We do it in phases.

## Phases

### Phase 0 – Setup
- [x] Branch: `feature/supabase-storage`
- [x] Document architecture touch points (`src/backend/supabase/storage-notes.md`)
- [x] Minimal Supabase client helper (`client.ts`)
- [x] Env vars: `OPENBOT_SUPABASE_URL`, `OPENBOT_SUPABASE_ANON_KEY`
- [x] SQL schema for agent metadata (`schema.sql`)
- [x] REST-backed agent metadata store (`agent-metadata-store.ts`)
- [x] Module exports (`index.ts`)

### Phase 1 – Minimum viable persistence (in progress)
- [ ] Dual-write agent create/update/delete from `AgentStore` into Supabase metadata (optional, non-blocking)
- [ ] Hydrate agent list from Supabase when local roster is empty (ephemeral disk recovery)
- [ ] Document required Supabase RLS / keys for a private host

### Phase 2 – Core data
- Migrate selected SQLite projections (agents, thread summaries)
- Keep full message bodies + file workspaces local initially

### Phase 3 – Deeper
- Agent shared tables
- Supabase Storage for attachments
- Reduce local disk dependence

## Risks
- Agent features that expect real local files may break or become slower
- Encryption / keyring assumptions may not map cleanly
- Performance and offline behavior will change

## Decision rule
If a change risks breaking core agent execution, keep local disk for that part and only move metadata/state to Supabase.

## How to try what exists today
1. Run `src/backend/supabase/schema.sql` in Supabase SQL editor.
2. Set `OPENBOT_SUPABASE_URL` and `OPENBOT_SUPABASE_ANON_KEY`.
3. Import `createAgentMetadataStore` from `src/backend/supabase` and call list/upsert in a small script or future dual-write hook.
