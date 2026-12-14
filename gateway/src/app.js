import Fastify    from 'fastify'
import cors       from '@fastify/cors'
import helmet     from '@fastify/helmet'
import compress   from '@fastify/compress'
import rateLimit  from '@fastify/rate-limit'
import sensible   from '@fastify/sensible'
import jwt        from '@fastify/jwt'

import { healthRoute } from './routes/health.js'
import { v1Routes }    from './routes/v1/index.js'

export async function buildApp(opts = {}) {
  const isProd = process.env.NODE_ENV === 'production'

  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL ?? 'info',
      ...(!isProd && {
        transport: { target: 'pino-pretty', options: { colorize: true } },
      }),
    },
    requestIdHeader: 'x-request-id',
    genReqId: (req) => req.headers['x-request-id'] ?? crypto.randomUUID(),
    ...opts,
  })

  // ── JWT ──────────────────────────────────────────────────────
  const jwtSecret = process.env.JWT_SECRET
  if (!jwtSecret) {
    if (isProd) throw new Error('JWT_SECRET environment variable is required in production')
    app.log.warn('JWT_SECRET not set — using insecure dev default. Set JWT_SECRET in .env')
  }
  await app.register(jwt, {
    secret: jwtSecret ?? 'dev-insecure-do-not-use-in-production',
  })

  // ── Security headers ──────────────────────────────────────
  await app.register(helmet, {
    contentSecurityPolicy: false, // handled by nginx in production
  })

  await app.register(cors, {
    origin: process.env.CORS_ORIGINS?.split(',') ?? [
      'http://localhost:5173',
      'http://localhost:3000',
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
    credentials: true,
  })

  // ── Compression + rate limiting ───────────────────────────
  await app.register(compress, { global: false })

  await app.register(rateLimit, {
    global: true,
    max: 100,
    timeWindow: '1 minute',
    // @fastify/rate-limit throws this value directly and reads .statusCode off
    // it; the shared setErrorHandler below reads flat .statusCode/.code/.message
    // too, so this must NOT be nested under an `error` key or both fall back to
    // a generic 500 (context.statusCode is 429, or 403 once banned).
    errorResponseBuilder: (_req, context) => ({
      statusCode: context.statusCode,
      code: 'RATE_LIMIT_EXCEEDED',
      message: `Too many requests. Retry after ${context.after}.`,
    }),
  })

  // ── HTTP error helpers (app.httpErrors.notFound etc.) ─────
  await app.register(sensible)

  // ── Global error handler ──────────────────────────────────
  app.setErrorHandler((error, request, reply) => {
    const status = error.statusCode ?? 500
    app.log.error({ err: error, requestId: request.id }, error.message)

    reply.status(status).send({
      error: {
        code:      error.code ?? (status >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR'),
        message:   status >= 500 ? 'An unexpected error occurred.' : error.message,
        requestId: request.id,
      },
    })
  })

  // ── 404 handler ───────────────────────────────────────────
  app.setNotFoundHandler((request, reply) => {
    reply.status(404).send({
      error: {
        code:      'NOT_FOUND',
        message:   `Route ${request.method} ${request.url} not found`,
        requestId: request.id,
      },
    })
  })

  // ── Routes ────────────────────────────────────────────────
  await app.register(healthRoute)
  await app.register(v1Routes, { prefix: '/api/v1' })

  return app
}
