# Supabase Storage Migration Plan (Openbot-1 lab)

## Goal
Replace (or gradually replace) local `/data` + SQLite storage with the user's Supabase project so the app can run without expensive persistent disks on Render/free tiers.

## Reality
OpenBot was designed as local-first:
- Main app state lives in SQLite (`openbot.db`)
- Agent shared tables use `node:sqlite` (see `src/backend/agent-data/`)
- Agent workspaces are real folders on disk
- Encryption/keyring and browser data also live on the filesystem

A full replacement is a large change. We will do it in phases.

## Phases

### Phase 0 – Setup (current)
- [x] Branch: `feature/supabase-storage`
- [ ] Document architecture touch points
- [ ] Add minimal Supabase client helper
- [ ] Environment variables for Supabase URL + keys

### Phase 1 – Minimum viable persistence
Focus on the smallest set that makes a hosted server useful from mobile:
- Account / session related state that must survive restarts
- Basic agent list + conversation metadata
- Avoid rewriting full agent file workspaces at first

### Phase 2 – Core data
- Migrate main SQLite tables that store agents, threads, messages
- Keep file workspaces local (or on a cheap volume) if needed

### Phase 3 – Deeper
- Agent shared tables
- Optional object storage (Supabase Storage) for attachments / files
- Reduce reliance on local disk as much as practical

## Risks
- Agent features that expect real local files may break or become slower
- Encryption / keyring assumptions may not map cleanly
- Performance and offline behavior will change

## Decision rule
If a change risks breaking core agent execution, keep local disk for that part and only move metadata/state to Supabase.

## Next concrete code steps
1. Add `src/backend/supabase/` helper (client + env)
2. Identify the exact open path of `openbot.db`
3. Create a thin storage interface that can later swap SQLite ↔ Supabase
