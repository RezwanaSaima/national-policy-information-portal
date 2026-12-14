import Redis from 'ioredis'

let _client = null

export function getRedis() {
  if (!_client) {
    const url = process.env.REDIS_URL
    if (!url) {
      if (process.env.NODE_ENV === 'production') {
        throw new Error('REDIS_URL is required in production')
      }
      return null
    }
    _client = new Redis(url, {
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      lazyConnect: false,
    })
    _client.on('error', (err) => {
      console.error('[redis] connection error:', err.message)
    })
  }
  return _client
}

export async function closeRedis() {
  if (_client) {
    await _client.quit()
    _client = null
  }
}

// ── Cache helpers ──────────────────────────────────────────────────────────────

export async function cacheGet(key) {
  const r = getRedis()
  if (!r) return null
  const val = await r.get(key)
  return val ? JSON.parse(val) : null
}

export async function cacheSet(key, value, ttlSeconds = 300) {
  const r = getRedis()
  if (!r) return
  await r.set(key, JSON.stringify(value), 'EX', ttlSeconds)
}

export async function cacheDel(key) {
  const r = getRedis()
  if (!r) return
  await r.del(key)
}
