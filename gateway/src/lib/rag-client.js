const RAG_BASE = process.env.RAG_SERVICE_URL ?? 'http://localhost:8000'
const RAG_TIMEOUT_MS = parseInt(process.env.RAG_TIMEOUT_MS ?? '30000', 10)

/**
 * Forward a request to the RAG Python service.
 * Normalises timeouts and non-2xx responses into thrown errors with .statusCode.
 */
export async function ragRequest(path, options = {}) {
  const url = `${RAG_BASE}${path}`
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), RAG_TIMEOUT_MS)

  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...options.headers,
      },
    })

    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      const err = new Error(body.detail ?? `RAG service responded with ${res.status}`)
      err.statusCode = res.status
      err.code = 'RAG_ERROR'
      throw err
    }

    return res.json()
  } catch (err) {
    if (err.name === 'AbortError') {
      const timeout = new Error('RAG service did not respond in time')
      timeout.statusCode = 504
      timeout.code = 'RAG_TIMEOUT'
      throw timeout
    }
    throw err
  } finally {
    clearTimeout(timer)
  }
}
