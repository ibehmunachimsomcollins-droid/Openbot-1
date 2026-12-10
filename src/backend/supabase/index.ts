export {
  createSupabaseClientPlaceholder,
  isSupabaseConfigured,
  readSupabaseConfig,
  type SupabaseClientPlaceholder,
  type SupabaseConfig,
} from "./client"

export {
  createAgentMetadataStore,
  createInMemoryAgentMetadataStore,
  createSupabaseAgentMetadataStore,
  type AgentMetadataRecord,
  type AgentMetadataStore,
} from "./agent-metadata-store"

export {
  dualWriteAgentRemove,
  dualWriteAgentUpsert,
  toAgentMetadataRecord,
} from "./dual-write"
