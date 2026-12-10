/**
 * Experimental interface for agent metadata that could later be backed by Supabase.
 *
 * This does NOT replace SQLite yet. It is the first seam we can implement against
 * Supabase without touching the full OpenBotDatabase / DatabaseCore stack.
 */

import { isSupabaseConfigured, readSupabaseConfig } from "./client"

export type AgentMetadataRecord = {
  id: string
  name: string
  title?: string
  description?: string
  provider?: string
  model?: string
  updatedAt: string
}

export type AgentMetadataStore = {
  list(): Promise<AgentMetadataRecord[]>
  get(id: string): Promise<AgentMetadataRecord | null>
  upsert(record: AgentMetadataRecord): Promise<void>
  remove(id: string): Promise<void>
}

/**
 * In-memory implementation used until Supabase tables and the real client exist.
 * Safe default: never breaks the app if Supabase is not configured.
 */
export function createInMemoryAgentMetadataStore(): AgentMetadataStore {
  const map = new Map<string, AgentMetadataRecord>()

  return {
    async list() {
      return [...map.values()]
    },
    async get(id) {
      return map.get(id) ?? null
    },
    async upsert(record) {
      map.set(record.id, record)
    },
    async remove(id) {
      map.delete(id)
    },
  }
}

/**
 * Factory: returns an experimental store only when Supabase env is present.
 * For now it still uses in-memory storage. Next step is to call Supabase REST/JS.
 */
export function createAgentMetadataStore(
  env: NodeJS.ProcessEnv = process.env,
): AgentMetadataStore | null {
  if (!isSupabaseConfigured(env)) return null

  // Config is available; keep the real HTTP client for the next commit.
  void readSupabaseConfig(env)
  return createInMemoryAgentMetadataStore()
}
