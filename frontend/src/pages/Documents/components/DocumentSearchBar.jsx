import { useRef } from 'react'
import { Search, X, SlidersHorizontal } from 'lucide-react'

export function DocumentSearchBar({
  query,
  onQueryChange,
  resultCount,
  isLoading,
  onToggleFilters,
  hasActiveFilters,
}) {
  const inputRef = useRef(null)

  return (
    <div
      className="px-5 py-4 shrink-0"
      style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.015)' }}
    >
      <div className="flex items-center gap-3">

        {/* Search input — takes all horizontal space */}
        <div className="relative flex-1">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 pointer-events-none"
            style={{ color: query ? 'rgba(0,210,150,0.55)' : 'rgba(255,255,255,0.28)', width: 18, height: 18 }}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={e => onQueryChange(e.target.value)}
            placeholder="Search acts, circulars, gazettes, policy documents…"
            autoComplete="off"
            spellCheck="false"
            className="w-full outline-none"
            style={{
              height:      56,
              paddingLeft: 44,
              paddingRight: query ? 40 : 16,
              background:  'rgba(255,255,255,0.05)',
              border:      `1.5px solid ${query ? 'rgba(0,106,78,0.40)' : 'rgba(255,255,255,0.09)'}`,
              borderRadius: 14,
              color:       '#F0F4F8',
              fontSize:    14,
              caretColor:  '#4ADE80',
              transition:  'border 200ms ease',
            }}
            aria-label="Search policy documents"
          />
          {query && (
            <button
              onClick={() => { onQueryChange(''); inputRef.current?.focus() }}
              className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center rounded-full hover:opacity-70 transition-opacity"
              style={{ width: 24, height: 24, background: 'rgba(255,255,255,0.08)' }}
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" style={{ color: 'rgba(255,255,255,0.50)' }} aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Mobile filter toggle — hidden on lg+ */}
        <button
          onClick={onToggleFilters}
          className="lg:hidden flex items-center gap-2 px-4 rounded-xl text-[13px] font-medium shrink-0 transition-colors"
          style={{
            height:      56,
            background:  hasActiveFilters ? 'rgba(0,106,78,0.18)' : 'rgba(255,255,255,0.05)',
            border:      `1.5px solid ${hasActiveFilters ? 'rgba(0,106,78,0.35)' : 'rgba(255,255,255,0.09)'}`,
            color:       hasActiveFilters ? '#4ADE80' : 'rgba(255,255,255,0.50)',
          }}
          aria-label="Toggle filters"
        >
          <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
          <span>Filters</span>
          {hasActiveFilters && (
            <span
              className="flex items-center justify-center text-[9px] font-bold rounded-full"
              style={{ width: 16, height: 16, background: '#006A4E', color: '#FFFFFF' }}
            >
              ✓
            </span>
          )}
        </button>

      </div>

      {/* Result count / status line */}
      {query.trim() && (
        <div className="mt-2.5 flex items-center gap-2" style={{ minHeight: 18 }}>
          {isLoading ? (
            <span className="text-[11px]" style={{ color: 'rgba(255,255,255,0.28)' }}>
              Searching…
            </span>
          ) : resultCount != null ? (
            <span className="text-[11px]" style={{ color: 'rgba(255,255,255,0.32)' }}>
              {resultCount === 0
                ? 'No documents found'
                : `${resultCount} document${resultCount === 1 ? '' : 's'} found`}
            </span>
          ) : null}
          {hasActiveFilters && !isLoading && (
            <span
              className="text-[10px] px-1.5 py-0.5 rounded"
              style={{
                background: 'rgba(0,106,78,0.14)',
                color:      'rgba(74,222,128,0.70)',
                border:     '1px solid rgba(0,106,78,0.22)',
              }}
            >
              Filters active
            </span>
          )}
        </div>
      )}
    </div>
  )
}
