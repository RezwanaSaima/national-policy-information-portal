/**
 * Audit log — writes to PostgreSQL when available, in-memory circular buffer otherwise.
 *
 * Event schema:
 *   id        — random UUID
 *   timestamp — ISO-8601
 *   actor     — username or "system"
 *   action    — dot-namespaced string, e.g. "auth.login.success"
 *   target    — resource affected, e.g. "admin_panel" or "ministry:mof"
 *   ip        — client IP
 *   metadata  — free-form object for additional context
 */

import { getDb } from './db.js'

const MAX_EVENTS = 1000

/** In-memory fallback when DB is not available */
/** @type {Array<import('./audit.js').AuditEvent>} */
const _events = []

/**
 * @param {{ actor: string, action: string, target: string, ip: string, metadata?: object }} event
 * @returns {import('./audit.js').AuditEvent}
 */
export async function writeAuditLog({ actor, action, target, ip, metadata = {} }) {
  const entry = {
    id:        crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    actor,
    action,
    target,
    ip,
    metadata,
  }

  const sql = getDb()
  if (sql) {
    // Persist to DB; fire-and-forget (don't block the calling request)
    sql`
      INSERT INTO audit_logs (id, actor, action, target, ip_address, metadata)
      VALUES (${entry.id}, ${actor}, ${action}, ${target}, ${ip}, ${metadata})
    `.catch(err => console.error('[audit] DB write failed:', err.message))
  } else {
    _events.unshift(entry)
    if (_events.length > MAX_EVENTS) _events.length = MAX_EVENTS
  }

  return entry
}

/**
 * @param {{ limit?: number, offset?: number }} opts
 */
export async function getAuditLogs({ limit = 50, offset = 0 } = {}) {
  const sql = getDb()
  if (sql) {
    const rows = await sql`
      SELECT
        id::text,
        created_at::text AS timestamp,
        actor,
        action,
        target,
        ip_address AS ip,
        metadata
      FROM audit_logs
      ORDER BY created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `
    const [{ total }] = await sql`SELECT COUNT(*)::int AS total FROM audit_logs`
    return { events: rows, total }
  }

  return {
    events: _events.slice(offset, offset + limit),
    total:  _events.length,
  }
}
