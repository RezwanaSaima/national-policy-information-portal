import { DOC_TYPES } from '../../lib/schemas.js'
import { getDb } from '../../lib/db.js'

const CATEGORIES = [
  { id: 'acts',      name: 'Acts & Laws',               nameBn: 'আইন ও বিধি',            count: 1248,  type: 'act'      },
  { id: 'circulars', name: 'Circulars',                  nameBn: 'পরিপত্র',                count: 12842, type: 'circular' },
  { id: 'policies',  name: 'Policies',                   nameBn: 'নীতিমালা',              count: 3421,  type: 'policy'   },
  { id: 'gazettes',  name: 'Gazettes',                   nameBn: 'গেজেট',                 count: 5673,  type: 'gazette'  },
  { id: 'rules',     name: 'Rules & Regulations',        nameBn: 'বিধিমালা',              count: 987,   type: 'rule'     },
  { id: 'orders',    name: 'Orders & Notifications',     nameBn: 'আদেশ ও বিজ্ঞপ্তি',     count: 360,   type: 'order'    },
]

export async function categoryRoutes(app) {
  app.get('/categories', {
    schema: {
      response: {
        200: {
          type: 'object',
          properties: {
            data: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id:     { type: 'string' },
                  name:   { type: 'string' },
                  nameBn: { type: 'string' },
                  count:  { type: 'integer' },
                  type:   { type: 'string', enum: DOC_TYPES },
                },
              },
            },
          },
        },
      },
    },
  }, async (_req, reply) => {
    const sql = getDb()
    if (sql) {
      const rows = await sql`
        SELECT document_type AS type, COUNT(*)::int AS count
        FROM documents
        WHERE is_current = true
        GROUP BY document_type
      `
      const countMap = Object.fromEntries(rows.map(r => [r.type, r.count]))
      const data = CATEGORIES.map(c => ({
        ...c,
        count: countMap[c.type] ?? 0,
      }))
      return reply.send({ data })
    }
    reply.send({ data: CATEGORIES })
  })
}
