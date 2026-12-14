import { api } from './api.js'

export async function search({ q, language = 'both', limit = 6, ministry, category }) {
  const body = { q, language, limit }
  if (ministry && ministry !== 'all') body.ministry = ministry
  if (category && category !== 'all') body.category = category
  return api.post('/search', body)
}

export function normalizeSearchResponse(data) {
  return {
    query:          data.query ?? '',
    answer:         data.answer ?? null,
    keyPoints:      data.key_points ?? [],
    sources:        data.sources ?? [],
    evidenceStatus: data.evidence_status
      ?? ((data.sources?.length ?? 0) > 0 ? 'supported' : 'insufficient'),
    followUps:      data.follow_ups ?? [],
    took:           data.took ?? null,
  }
}
