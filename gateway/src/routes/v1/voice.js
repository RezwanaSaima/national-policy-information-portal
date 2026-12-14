import { ragRequest } from '../../lib/rag-client.js'

export async function voiceRoutes(app) {
  // Proxy multipart audio upload to the RAG service's Whisper transcription endpoint.
  // We stream the raw body through rather than parsing it — the RAG service handles
  // multipart decoding itself.
  app.post('/voice/transcribe', {
    config: { rateLimit: { max: 10, timeWindow: '1 minute' } },
  }, async (request, reply) => {
    const RAG_BASE = process.env.RAG_SERVICE_URL ?? 'http://localhost:8000'
    const RAG_TIMEOUT_MS = parseInt(process.env.RAG_TIMEOUT_MS ?? '60000', 10)

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), RAG_TIMEOUT_MS)

    try {
      const res = await fetch(`${RAG_BASE}/api/v1/transcribe`, {
        method: 'POST',
        body: request.raw,
        headers: {
          'content-type': request.headers['content-type'],
          'x-forwarded-for': request.ip,
          'x-request-id': request.id,
        },
        signal: controller.signal,
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        return reply.status(res.status).send({
          error: {
            code:    body.detail ? 'TRANSCRIPTION_ERROR' : 'RAG_ERROR',
            message: body.detail ?? `RAG service responded with ${res.status}`,
          },
        })
      }

      const data = await res.json()
      reply.send(data)
    } catch (err) {
      clearTimeout(timer)
      if (err.name === 'AbortError') {
        return reply.status(504).send({
          error: { code: 'TIMEOUT', message: 'Transcription timed out. Please try again.' },
        })
      }
      const isDown = err.cause?.code === 'ECONNREFUSED' || err.code === 'ECONNREFUSED'
      return reply.status(503).send({
        error: {
          code:    isDown ? 'RAG_UNAVAILABLE' : 'TRANSCRIPTION_ERROR',
          message: isDown
            ? 'The transcription service is temporarily unavailable.'
            : err.message,
        },
      })
    } finally {
      clearTimeout(timer)
    }
  })
}
