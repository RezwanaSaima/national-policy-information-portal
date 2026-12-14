export async function healthRoute(app) {
  app.get('/health', {
    schema: {
      response: {
        200: {
          type: 'object',
          properties: {
            status:    { type: 'string' },
            service:   { type: 'string' },
            timestamp: { type: 'string' },
            uptime:    { type: 'number' },
          },
        },
      },
    },
  }, async (_req, reply) => {
    reply.send({
      status:    'ok',
      service:   'gateway',
      timestamp: new Date().toISOString(),
      uptime:    process.uptime(),
    })
  })
}
