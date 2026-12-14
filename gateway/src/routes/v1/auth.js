import { writeAuditLog } from '../../lib/audit.js'
import bcrypt from 'bcryptjs'


export async function authRoutes(app) {
  app.post('/auth/login', {
    // Tight rate limit on the login endpoint to prevent brute-force
    config: { rateLimit: { max: 10, timeWindow: '1 minute' } },
    schema: {
      body: {
        type: 'object',
        required: ['username', 'password'],
        properties: {
          username: { type: 'string', minLength: 1, maxLength: 64 },
          password: { type: 'string', minLength: 1, maxLength: 128 },
        },
        additionalProperties: false,
      },
      response: {
        200: {
          type: 'object',
          properties: {
            token:     { type: 'string' },
            expiresIn: { type: 'integer' },
          },
        },
      },
    },
  }, async (request, reply) => {
    const { username, password } = request.body
    const ip = request.ip

    const validUser = process.env.ADMIN_USERNAME ?? 'admin'
    const validPass = process.env.ADMIN_PASSWORD

    if (!validPass) {
      app.log.error('ADMIN_PASSWORD env var is not set — admin login disabled')
      return reply.status(503).send({
        error: { code: 'NOT_CONFIGURED', message: 'Admin authentication is not configured.' },
      })
    }

    // Support bcrypt-hashed passwords (recommended for production):
    //   ADMIN_PASSWORD=$(node -e "require('bcryptjs').hash('yourpass', 12).then(console.log)")
    // Falls back to timing-safe plaintext comparison for dev convenience.
    let ok = false
    if (username === validUser) {
      if (validPass.startsWith('$2a$') || validPass.startsWith('$2b$')) {
        ok = await bcrypt.compare(password, validPass)
      } else {
        const { timingSafeEqual: tse, createHash } = await import('node:crypto')
        const ha = createHash('sha256').update(password).digest()
        const hb = createHash('sha256').update(validPass).digest()
        ok = ha.length === hb.length && tse(ha, hb)
      }
    }

    await writeAuditLog({
      actor:  username,
      action: ok ? 'auth.login.success' : 'auth.login.failure',
      target: 'admin_panel',
      ip,
      metadata: ok ? {} : { reason: 'invalid_credentials' },
    })

    if (!ok) {
      app.log.warn({ ip, username }, 'Failed admin login attempt')
      // Use a generic message to avoid leaking whether the username exists
      return reply.status(401).send({
        error: { code: 'UNAUTHORIZED', message: 'Invalid credentials.' },
      })
    }

    const TTL_SECONDS = 8 * 60 * 60  // 8 hours
    const token = app.jwt.sign(
      { sub: username, role: 'admin' },
      { expiresIn: TTL_SECONDS },
    )

    app.log.info({ ip, username }, 'Admin login successful')
    return { token, expiresIn: TTL_SECONDS }
  })
}
