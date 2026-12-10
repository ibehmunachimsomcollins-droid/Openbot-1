/**
 * Non-blocking dual-write of agent metadata to Supabase.
 * Failures are swallowed so local SQLite remains source of truth.
 */

import { createOpenBotLogger } from "@openbot/logging"
import {
  createAgentMetadataStore,
  type AgentMetadataRecord,
  type AgentMetadataStore,
} from "./agent-metadata-store"

const logger = createOpenBotLogger("supabase-dual-write")

let store: AgentMetadataStore | null | undefined

function getStore(): AgentMetadataStore | null {
  if (store === undefined) {
    try {
      store = createAgentMetadataStore()
    } catch (error) {
      logger.warn("Supabase metadata store init failed", error)
      store = null
    }
  }
  return store
}

export function toAgentMetadataRecord(input: {
  id: string
  name: string
  title?: string
  description?: string
  provider?: string
  model?: string
}): AgentMetadataRecord {
  return {
    id: input.id,
    name: input.name,
    title: input.title,
    description: input.description,
    provider: input.provider,
    model: input.model,
    updatedAt: new Date().toISOString(),
  }
}

/** Fire-and-forget upsert. Never throws to the caller. */
export function dualWriteAgentUpsert(input: {
  id: string
  name: string
  title?: string
  description?: string
  provider?: string
  model?: string
}): void {
  const target = getStore()
  if (!target) return
  const record = toAgentMetadataRecord(input)
  void target.upsert(record).catch((error) => {
    logger.warn("Supabase agent upsert failed", error)
  })
}

/** Fire-and-forget remove. Never throws to the caller. */
export function dualWriteAgentRemove(id: string): void {
  const target = getStore()
  if (!target) return
  void target.remove(id).catch((error) => {
    logger.warn("Supabase agent remove failed", error)
  })
}
