import { getDb } from '../../lib/db.js'

export async function statsRoutes(app) {
  app.get('/stats', {
    schema: {
      response: {
        200: {
          type: 'object',
          properties: {
            total:       { type: 'integer' },
            acts:        { type: 'integer' },
            policies:    { type: 'integer' },
            circulars:   { type: 'integer' },
            gazettes:    { type: 'integer' },
            rules:       { type: 'integer' },
            ministries:  { type: 'integer' },
            lastUpdated: { type: 'string' },
          },
        },
      },
    },
  }, async (_req, reply) => {
    const sql = getDb()
    if (sql) {
      const rows = await sql`
        SELECT
          COUNT(*)                                               AS total,
          COUNT(*) FILTER (WHERE document_type = 'act')        AS acts,
          COUNT(*) FILTER (WHERE document_type = 'policy')     AS policies,
          COUNT(*) FILTER (WHERE document_type = 'circular')   AS circulars,
          COUNT(*) FILTER (WHERE document_type = 'gazette')    AS gazettes,
          COUNT(*) FILTER (WHERE document_type = 'rule')       AS rules
        FROM documents
        WHERE is_current = true
      `
      const [minRow] = await sql`SELECT COUNT(*) AS total FROM ministries WHERE is_active = true`
      const r = rows[0]
      return reply.send({
        total:      Number(r.total),
        acts:       Number(r.acts),
        policies:   Number(r.policies),
        circulars:  Number(r.circulars),
        gazettes:   Number(r.gazettes),
        rules:      Number(r.rules),
        ministries: Number(minRow.total),
        lastUpdated: new Date().toISOString(),
      })
    }

    // Seed data fallback
    reply.send({
      total: 24531,
      acts: 1248,
      policies: 5673,
      circulars: 12842,
      gazettes: 3200,
      rules: 987,
      ministries: 37,
      lastUpdated: new Date().toISOString(),
    })
  })
}
