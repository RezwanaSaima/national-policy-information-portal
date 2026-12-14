/**
 * Conversation and message persistence helpers.
 * Writes to PostgreSQL when available; silently no-ops otherwise.
 */

import { getDb } from './db.js'

/**
 * Find or create a conversation for a given IP + language combination.
 * A new conversation is created if the last one is older than IDLE_MINUTES.
 */
const IDLE_MINUTES = 30

export async function getOrCreateConversation({ ip, language = 'en' }) {
  const sql = getDb()
  if (!sql) return null

  const [existing] = await sql`
    SELECT id FROM conversations
    WHERE ip_address = ${ip}
      AND language = ${language}
      AND last_activity > NOW() - INTERVAL '${sql(String(IDLE_MINUTES))} minutes'
    ORDER BY last_activity DESC
    LIMIT 1
  `
  if (existing) return existing.id

  const [created] = await sql`
    INSERT INTO conversations (ip_address, language)
    VALUES (${ip}, ${language})
    RETURNING id
  `
  return created.id
}

/**
 * Append a user question + assistant answer as two messages in a conversation.
 */
export async function saveMessage({ conversationId, role, content, sources = [], tookMs = null }) {
  const sql = getDb()
  if (!sql || !conversationId) return

  const tookMsInt = tookMs != null ? Math.round(tookMs) : null
  await sql`
    INSERT INTO messages (conversation_id, role, content, sources, took_ms)
    VALUES (${conversationId}, ${role}, ${content}, ${JSON.stringify(sources)}, ${tookMsInt})
  `
  await sql`
    UPDATE conversations SET last_activity = NOW() WHERE id = ${conversationId}
  `
}
