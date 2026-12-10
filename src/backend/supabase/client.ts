/**
 * Minimal Supabase client helper for the experimental storage migration.
 * This is intentionally small. It does not yet replace SQLite or file storage.
 *
 * Required environment variables:
 * - OPENBOT_SUPABASE_URL
 * - OPENBOT_SUPABASE_ANON_KEY  (or service role key only on trusted server processes)
 */

export type SupabaseConfig = {
  url: string
  anonKey: string
}

export function readSupabaseConfig(
  env: NodeJS.ProcessEnv = process.env,
): SupabaseConfig | null {
  const url = env.OPENBOT_SUPABASE_URL?.trim()
  const anonKey = env.OPENBOT_SUPABASE_ANON_KEY?.trim()

  if (!url || !anonKey) {
    return null
  }

  return { url, anonKey }
}

export function isSupabaseConfigured(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  return readSupabaseConfig(env) !== null
}

/**
 * Placeholder for a future real client.
 * We deliberately avoid adding the @supabase/supabase-js dependency
 * until the migration design is clearer and we know which process
 * (main / backend host / server mode) should own the connection.
 */
export type SupabaseClientPlaceholder = {
  config: SupabaseConfig
  // Future: from('@table').select() etc.
}

export function createSupabaseClientPlaceholder(
  env: NodeJS.ProcessEnv = process.env,
): SupabaseClientPlaceholder | null {
  const config = readSupabaseConfig(env)
  if (!config) return null
  return { config }
}
