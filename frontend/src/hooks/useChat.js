import { useState, useCallback } from 'react'
import { search, normalizeSearchResponse } from '../services/chatService.js'

let _nextId = 1

export function useChat() {
  const [turns, setTurns] = useState([])

  const ask = useCallback(async (question, opts = {}) => {
    const id = _nextId++
    const timestamp = new Date().toISOString()

    setTurns(prev => [
      ...prev,
      {
        id,
        question,
        answer: null,
        keyPoints: [],
        sources: [],
        evidenceStatus: null,
        followUps: [],
        took: null,
        isLoading: true,
        error: null,
        timestamp,
        ministry: opts.ministry ?? null,
      },
    ])

    try {
      const raw = await search({
        q: question,
        language: opts.language ?? 'both',
        limit: 6,
        ministry: opts.ministry,
        category: opts.category,
      })

      const data = normalizeSearchResponse(raw)

      setTurns(prev => prev.map(t =>
        t.id !== id ? t : {
          ...t,
          answer:         data.answer,
          keyPoints:      data.keyPoints,
          sources:        data.sources,
          evidenceStatus: data.evidenceStatus,
          followUps:      data.followUps,
          took:           data.took,
          isLoading:      false,
        },
      ))
    } catch (err) {
      setTurns(prev => prev.map(t =>
        t.id !== id ? t : { ...t, isLoading: false, error: err.message },
      ))
    }
  }, [])

  const reset = useCallback(() => {
    _nextId = 1
    setTurns([])
  }, [])

  const isLoading = turns.some(t => t.isLoading)

  return { turns, ask, reset, isLoading }
}
