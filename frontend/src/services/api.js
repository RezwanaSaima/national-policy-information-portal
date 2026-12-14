const BASE = '/api/v1'
const TIMEOUT_MS = 180_000

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message)
    this.status = status
    this.code = code
  }
}

async function _request(path, options = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

  const { body, headers: extraHeaders = {}, ...rest } = options

  let finalBody = body
  let contentHeaders = {}
  if (body instanceof FormData) {
    finalBody = body
  } else if (body !== undefined) {
    finalBody = JSON.stringify(body)
    contentHeaders = { 'Content-Type': 'application/json' }
  }

  try {
    const res = await fetch(`${BASE}${path}`, {
      ...rest,
      body: finalBody,
      headers: { ...contentHeaders, ...extraHeaders },
      signal: controller.signal,
    })

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}))
      throw new ApiError(
        res.status,
        errBody.error?.code ?? 'HTTP_ERROR',
        errBody.error?.message ?? `HTTP ${res.status}`,
      )
    }

    return res.json().catch(() => {
      throw new ApiError(502, 'INVALID_RESPONSE', 'The server returned an unreadable response. Please try again.')
    })
  } catch (err) {
    if (err instanceof ApiError) throw err
    if (err.name === 'AbortError') throw new ApiError(504, 'TIMEOUT', 'Request timed out. Please try again.')
    throw new ApiError(0, 'NETWORK_ERROR', err.message ?? 'Network error. Please try again.')
  } finally {
    clearTimeout(timer)
  }
}

export const api = {
  get:  (path, params) => {
    const url = params && Object.keys(params).length
      ? `${path}?${new URLSearchParams(params)}`
      : path
    return _request(url, { method: 'GET' })
  },
  post: (path, body) => _request(path, { method: 'POST', body }),
}
