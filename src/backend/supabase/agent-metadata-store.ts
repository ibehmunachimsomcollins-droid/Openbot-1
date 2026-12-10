/**
 * Experimental agent metadata store.
 * When OPENBOT_SUPABASE_URL + OPENBOT_SUPABASE_ANON_KEY are set, uses Supabase REST.
 * Otherwise returns null from the factory (callers keep using local SQLite).
 */

import { isSupabaseConfigured, readSupabaseConfig, type SupabaseConfig } from "./client"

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

type DbRow = {
  id: string
  name: string
  title: string | null
  description: string | null
  provider: string | null
  model: string | null
  updated_at: string
}

function rowToRecord(row: DbRow): AgentMetadataRecord {
  return {
    id: row.id,
    name: row.name,
    title: row.title ?? undefined,
    description: row.description ?? undefined,
    provider: row.provider ?? undefined,
    model: row.model ?? undefined,
    updatedAt: row.updated_at,
  }
}

function recordToRow(record: AgentMetadataRecord): Record<string, unknown> {
  return {
    id: record.id,
    name: record.name,
    title: record.title ?? null,
    description: record.description ?? null,
    provider: record.provider ?? null,
    model: record.model ?? null,
    updated_at: record.updatedAt || new Date().toISOString(),
  }
}

async function supabaseRest<T>(
  config: SupabaseConfig,
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const url = `${config.url.replace(/\/$/, "")}/rest/v1/${path}`
  const headers: Record<string, string> = {
    apikey: config.anonKey,
    Authorization: `Bearer ${config.anonKey}`,
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string> | undefined),
  }

  const response = await fetch(url, { ...init, headers })
  if (!response.ok) {
    const body = await response.text().catch(() => "")
    throw new Error(`Supabase REST ${response.status}: ${body || response.statusText}`)
  }

  if (response.status === 204) return undefined as T
  const text = await response.text()
  if (!text) return undefined as T
  return JSON.parse(text) as T
}

export function createSupabaseAgentMetadataStore(config: SupabaseConfig): AgentMetadataStore {
  const table = "openbot_agent_metadata"

  return {
    async list() {
      const rows = await supabaseRest<DbRow[]>(
        config,
        `${table}?select=*&order=updated_at.desc`,
      )
      return (rows ?? []).map(rowToRecord)
    },

    async get(id) {
      const rows = await supabaseRest<DbRow[]>(
        config,
        `${table}?id=eq.${encodeURIComponent(id)}&select=*&limit=1`,
      )
      const row = rows?.[0]
      return row ? rowToRecord(row) : null
    },

    async upsert(record) {
      await supabaseRest(config, `${table}?on_conflict=id`, {
        method: "POST",
        headers: {
          Prefer: "resolution=merge-duplicates,return=minimal",
        },
        body: JSON.stringify(recordToRow(record)),
      })
    },

    async remove(id) {
      await supabaseRest(config, `${table}?id=eq.${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { Prefer: "return=minimal" },
      })
    },
  }
}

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
 * Returns a store when Supabase is configured; otherwise null.
 * Callers should keep using local SQLite when this returns null.
 */
export function createAgentMetadataStore(
  env: NodeJS.ProcessEnv = process.env,
): AgentMetadataStore | null {
  if (!isSupabaseConfigured(env)) return null
  const config = readSupabaseConfig(env)
  if (!config) return null
  return createSupabaseAgentMetadataStore(config)
}
