import { getAuditLogs, writeAuditLog } from '../../lib/audit.js'

// Ministry IDs that have a crawler configured in rag-service/ingest/metadata.py
const CRAWL_REGISTRY_IDS = ['mof', 'mle', 'moef', 'moe', 'mohfw', 'moa', 'molaw', 'mopa', 'modmr', 'mocom']

/** @param {import('fastify').FastifyInstance} app */
async function verifyAdmin(request, reply) {
  try {
    await request.jwtVerify()
    if (request.user?.role !== 'admin') {
      return reply.code(403).send({
        error: { code: 'FORBIDDEN', message: 'Admin access required.' },
      })
    }
  } catch (_err) {
    return reply.code(401).send({
      error: { code: 'UNAUTHORIZED', message: 'Authentication required.' },
    })
  }
}

export async function adminRoutes(app) {
  // All routes in this plugin require a valid admin JWT
  app.addHook('preValidation', verifyAdmin)

  // ── GET /admin/crawlers ───────────────────────────────────────────────────
  app.get('/admin/crawlers', {
    schema: {
      response: {
        200: {
          type: 'object',
          properties: {
            configured: { type: 'array', items: { type: 'string' } },
            total: { type: 'integer' },
          },
        },
      },
    },
  }, async (request, _reply) => {
    await writeAuditLog({
      actor:  request.user?.sub ?? 'unknown',
      action: 'admin.crawlers.list',
      target: 'crawlers',
      ip:     request.ip,
    })
    return { configured: CRAWL_REGISTRY_IDS, total: CRAWL_REGISTRY_IDS.length }
  })

  // ── GET /admin/audit-logs ─────────────────────────────────────────────────
  app.get('/admin/audit-logs', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          limit:  { type: 'integer', minimum: 1, maximum: 200, default: 50 },
          offset: { type: 'integer', minimum: 0, default: 0 },
        },
        additionalProperties: false,
      },
      response: {
        200: {
          type: 'object',
          properties: {
            events: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id:        { type: 'string' },
                  timestamp: { type: 'string' },
                  actor:     { type: 'string' },
                  action:    { type: 'string' },
                  target:    { type: 'string' },
                  ip:        { type: 'string' },
                  metadata:  { type: 'object' },
                },
              },
            },
            total: { type: 'integer' },
          },
        },
      },
    },
  }, async (request, _reply) => {
    const { limit = 50, offset = 0 } = request.query
    return await getAuditLogs({ limit, offset })
  })
}
