# OpenBot main database location (lab notes)

## Where the main DB lives

File: `src/backend/database/database-core.ts`

```ts
this.path = join(options.userDataPath, "openbot.db");
```

So the main database is always:

```text
{userDataPath}/openbot.db
```

It is opened with Node's built-in `node:sqlite` (`DatabaseSync`), not better-sqlite3.

## Related pieces

| Piece | Role |
|------|------|
| `DatabaseCore` | Opens SQLite, migrations, transactions, orchestration events |
| `OpenBotDatabase` | High-level API used by the rest of the app |
| `AgentStore` | Agents + workspace folders (uses `OpenBotDatabase` + real folders) |
| `src/backend/agent-data/*` | Separate SQLite for agent-shared tables |

## Implication for Supabase

We cannot simply “point the path at Supabase”.
We need either:

1. A compatibility layer that implements the same operations against Postgres, or
2. Gradual dual-write / read-from-Supabase for selected tables only.

Phase 1 should target **metadata** (agents list, basic conversation index), not full message history or file workspaces.
