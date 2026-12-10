# Experimental Supabase storage (Openbot-1 lab)

This folder is the start of a path to store some OpenBot state in Supabase so a hosted server can run without a large paid disk.

## Status

| Item | Status |
|------|--------|
| Env config helper | Done (`client.ts`) |
| Agent metadata table SQL | Done (`schema.sql`) |
| Agent metadata REST store | Done (`agent-metadata-store.ts`) |
| Wired into AgentStore / UI | Not yet |
| Conversations / messages | Not yet |
| Agent workspace files | Still local disk |

## Setup

1. In your Supabase project (Grok 2.3), open the SQL editor.
2. Run the contents of `schema.sql`.
3. Set environment variables on the host:

```bash
OPENBOT_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
OPENBOT_SUPABASE_ANON_KEY=your_anon_key
```

4. The factory `createAgentMetadataStore()` returns a live REST-backed store when those are set; otherwise it returns `null` and the app should keep using SQLite only.

## Safety

- No production code path is forced to use Supabase yet.
- Original SQLite behavior is unchanged until we explicitly wire the store into `AgentStore` / boot.
- Prefer service role only on a trusted server process; do not ship service role keys to browsers.

## Next implementation targets

1. Optional dual-write of agent create/update/delete into this store from `AgentStore`.
2. Optional hydrate-from-Supabase on empty local roster (recovery after ephemeral disk).
3. Later: conversation index / message summaries if metadata proves stable.
