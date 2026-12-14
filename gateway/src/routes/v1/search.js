import { ragRequest } from '../../lib/rag-client.js'
import { DOC_TYPES } from '../../lib/schemas.js'
import { cacheGet, cacheSet } from '../../lib/redis.js'
import { getOrCreateConversation, saveMessage } from '../../lib/conversations.js'

const SEARCH_CACHE_TTL = 300 // 5 minutes

const bodySchema = {
  type: 'object',
  required: ['q'],
  properties: {
    q: { type: 'string', minLength: 1, maxLength: 512 },
    language: {
      type: 'string',
      enum: ['en', 'bn', 'both'],
      default: 'both',
    },
    filters: {
      type: 'object',
      properties: {
        type:       { type: 'string', enum: DOC_TYPES },
        ministryId: { type: 'string' },
        dateFrom:   { type: 'string', format: 'date' },
        dateTo:     { type: 'string', format: 'date' },
      },
      additionalProperties: false,
    },
    limit:    { type: 'integer', minimum: 1, maximum: 20, default: 5 },
    offset:   { type: 'integer', minimum: 0, default: 0 },
    ministry: { type: 'string' },
    category: { type: 'string' },
  },
  additionalProperties: false,
}

const responseSchema = {
  type: 'object',
  properties: {
    query:  { type: 'string' },
    answer: { type: 'string' },
    sources: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id:          { type: 'string' },
          title:       { type: 'string' },
          titleBn:     { type: ['string', 'null'] },
          excerpt:     { type: 'string' },
          section:     { type: ['string', 'null'] },
          page:        { type: ['integer', 'null'] },
          chunkIndex:  { type: ['integer', 'null'] },
          relevance:   { type: 'number' },
          ministry:    { type: ['string', 'null'] },
          ministryId:  { type: ['string', 'null'] },
          type:        { type: ['string', 'null'] },
          date:        { type: ['string', 'null'] },
          fileUrl:     { type: ['string', 'null'] },
          ministryUrl: { type: ['string', 'null'] },
        },
      },
    },
    key_points:      { type: 'array', items: { type: 'string' } },
    follow_ups:      { type: 'array', items: { type: 'string' } },
    evidence_status: { type: 'string' },
    total: { type: 'integer' },
    took:  { type: 'number' },
  },
}

export async function searchRoutes(app) {
  app.post('/search', {
    config: { rateLimit: { max: 20, timeWindow: '1 minute' } },
    schema: {
      body: bodySchema,
    },
  }, async (request, reply) => {
    const { q, language, filters, limit, offset, ministry, category } = request.body

    const ragBody = { q, language, filters, limit, offset }
    if (ministry) ragBody.ministry = ministry
    if (category) ragBody.category = category

    // Cache key: stable hash of the search parameters
    const cacheKey = `search:${JSON.stringify({ q, language, filters, limit, ministry, category })}`

    const cached = await cacheGet(cacheKey)
    if (cached) {
      reply.header('X-Cache', 'HIT')
      return reply.send(cached)
    }

    try {
      const result = await ragRequest('/api/v1/search', {
        method: 'POST',
        body: JSON.stringify(ragBody),
        headers: { 'X-Request-ID': request.id },
      })
      // Cache successful results with evidence (don't cache "insufficient" responses)
      if (result.evidence_status !== 'insufficient') {
        await cacheSet(cacheKey, result, SEARCH_CACHE_TTL)
      }

      // Persist conversation history (fire-and-forget — don't block the response)
      const convLanguage = ragBody.language ?? 'en'
      getOrCreateConversation({ ip: request.ip, language: convLanguage })
        .then(async convId => {
          if (!convId) return
          await saveMessage({ conversationId: convId, role: 'user', content: q })
          await saveMessage({
            conversationId: convId,
            role:    'assistant',
            content: result.answer ?? '',
            sources: result.sources ?? [],
            tookMs:  result.took ?? null,
          })
        })
        .catch(err => request.log.warn({ err }, 'Conversation persistence failed'))

      reply.header('X-Cache', 'MISS')
      reply.send(result)
    } catch (err) {
      const isNetworkError = err.code === 'RAG_TIMEOUT' || err.cause?.code === 'ECONNREFUSED'
      if (err.statusCode === 504 || isNetworkError) {
        reply.status(503).send({
          error: {
            code: 'RAG_UNAVAILABLE',
            message: 'The search service is temporarily unavailable. Please try again shortly.',
          },
        })
        return
      }
      throw err
    }
  })
}
