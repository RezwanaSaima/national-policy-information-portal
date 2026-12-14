import postgres from 'postgres'

let _sql = null

export function getDb() {
  if (!_sql) {
    const url = process.env.DATABASE_URL
    if (!url) {
      if (process.env.NODE_ENV === 'production') {
        throw new Error('DATABASE_URL is required in production')
      }
      // Return null in dev if not configured — routes fall back to seed data
      return null
    }
    _sql = postgres(url, {
      max: 10,
      idle_timeout: 30,
      connect_timeout: 10,
      transform: { undefined: null },
    })
  }
  return _sql
}

export async function closeDb() {
  if (_sql) {
    await _sql.end()
    _sql = null
  }
}
