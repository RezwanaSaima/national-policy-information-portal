import { useState, useEffect, useRef, useCallback } from 'react'
import { search } from '../../../services/chatService.js'
import { listDocuments } from '../../../services/documentService.js'

const DEBOUNCE_MS = 420

function applyClientFilters(docs, filters) {
  let out = docs
  if (filters.docType && filters.docType !== 'all') {
    out = out.filter(d => d.type === filters.docType)
  }
  if (filters.ministry && filters.ministry !== 'all') {
    out = out.filter(d =>
      d.ministryId === filters.ministry ||
      d.ministry?.toLowerCase().includes(filters.ministry.toLowerCase())
    )
  }
  if (filters.dateRange && filters.dateRange !== 'all') {
    const years  = filters.dateRange === 'year' ? 1 : filters.dateRange === '3years' ? 3 : 5
    const cutoff = new Date()
    cutoff.setFullYear(cutoff.getFullYear() - years)
    out = out.filter(d => !d.date || new Date(d.date) >= cutoff)
  }
  return out
}

export function useDocumentSearch(query, filters) {
  const [results,     setResults]     = useState([])
  const [isLoading,   setIsLoading]   = useState(false)
  const [error,       setError]       = useState(null)
  const [hasSearched, setHasSearched] = useState(false)

  const abortRef = useRef(null)
  const timerRef = useRef(null)

  const runSearch = useCallback(async (q, f) => {
    if (abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setIsLoading(true)
    setError(null)

    try {
      let docs
      if (q) {
        // Full semantic search via RAG
        const data = await search({
          q,
          language: f.language ?? 'both',
          limit: 20,
          ministry: f.ministry !== 'all' ? f.ministry : undefined,
          category: f.category !== 'all' ? f.category : undefined,
        })
        docs = (data.sources ?? []).map((s, i) => ({
          ...s,
          id: s.id ?? `api-${i}`,
          ministryId: s.ministryId ?? '',
        }))
        docs = applyClientFilters(docs, f)
      } else {
        // Browse mode — list documents from gateway without semantic search
        const data = await listDocuments({
          type:       f.docType !== 'all' ? f.docType : undefined,
          ministryId: f.ministry !== 'all' ? f.ministry : undefined,
          language:   f.language !== 'all' ? f.language : undefined,
        })
        docs = data.data ?? []
      }

      if (!controller.signal.aborted) {
        setResults(docs)
        setHasSearched(true)
      }
    } catch (err) {
      if (err.name === 'AbortError' || controller.signal.aborted) return
      setResults([])
      setHasSearched(true)
      setError(err.message ?? 'Search failed. Please try again.')
    } finally {
      if (!controller.signal.aborted) setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const q = query.trim()

    clearTimeout(timerRef.current)
    if (abortRef.current) abortRef.current.abort()

    if (!q) {
      setResults([])
      setHasSearched(false)
      setIsLoading(false)
      setError(null)
      return
    }

    setIsLoading(true)
    timerRef.current = setTimeout(() => runSearch(q, filters), DEBOUNCE_MS)

    return () => clearTimeout(timerRef.current)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, JSON.stringify(filters), runSearch])

  return { results, isLoading, hasSearched, error }
}
