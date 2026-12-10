# Supabase Storage Migration Plan (Openbot-1 lab)

## Goal
Replace (or gradually replace) local `/data` + SQLite storage with the user's Supabase project so the app can run without expensive persistent disks on Render/free tiers.

## Reality
OpenBot was designed as local-first:
- Main app state lives in SQLite (`openbot.db` at `{userDataPath}/openbot.db`)
- Agent shared tables use `node:sqlite`
- Agent workspaces are real folders on disk

## Phases

### Phase 0 – Setup
- [x] Branch: `feature/supabase-storage-v2` (clean)
- [x] Env helper, schema, REST metadata store, dual-write helper

### Phase 1 – Minimum viable persistence (next)
- [ ] Optional dual-write from AgentStore (non-blocking)
- [ ] Hydrate agent list from Supabase when local roster is empty

### Phase 2 – Core data
- Selected SQLite projections to Supabase

### Phase 3 – Deeper
- Shared tables, attachments via Supabase Storage

## Decision rule
If a change risks breaking core agent execution, keep local disk for that part and only move metadata/state to Supabase.
