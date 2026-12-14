import { api } from './api.js'

export function listDocuments({ type, ministryId, language, q, page, limit } = {}) {
  const params = {}
  if (type       && type !== 'all')       params.type = type
  if (ministryId && ministryId !== 'all') params.ministryId = ministryId
  if (language   && language !== 'all')   params.language = language
  if (q)         params.q = q
  if (page)      params.page = page
  if (limit)     params.limit = limit
  return api.get('/documents', params)
}

export function getDocument(id) {
  return api.get(`/documents/${encodeURIComponent(id)}`)
}

export function getStats() {
  return api.get('/stats')
}
