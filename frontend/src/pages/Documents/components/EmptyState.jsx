import { FileSearch, RotateCcw } from 'lucide-react'

const SUGGESTIONS = [
  'Use broader or different keywords',
  'Remove ministry or type filters',
  'Try searching in both languages',
  'Check for spelling variations',
]

export function EmptyState({ query, hasActiveFilters, onClearFilters }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-8 text-center max-w-md mx-auto">

      <div
        className="flex items-center justify-center rounded-2xl mb-6"
        style={{
          width:      72,
          height:     72,
          background: 'rgba(255,255,255,0.04)',
          border:     '1px solid rgba(255,255,255,0.07)',
        }}
      >
        <FileSearch
          className="w-8 h-8"
          style={{ color: 'rgba(255,255,255,0.18)' }}
          aria-hidden="true"
        />
      </div>

      <h2
        className="font-semibold mb-2"
        style={{ color: '#E2E8F0', fontSize: '16px' }}
      >
        No official documents matched your search
      </h2>

      {query && (
        <p
          className="mb-6"
          style={{ color: 'rgba(255,255,255,0.36)', fontSize: '13px' }}
        >
          No results for &ldquo;<span style={{ color: 'rgba(255,255,255,0.55)' }}>{query}</span>&rdquo;
        </p>
      )}

      <div
        className="w-full rounded-xl p-4 mb-6 text-left"
        style={{
          background: 'rgba(255,255,255,0.03)',
          border:     '1px solid rgba(255,255,255,0.07)',
        }}
      >
        <p
          className="text-[11px] font-semibold uppercase tracking-widest mb-3"
          style={{ color: 'rgba(255,255,255,0.28)' }}
        >
          Try adjusting your search
        </p>
        <ul className="space-y-2">
          {SUGGESTIONS.map((tip, i) => (
            <li
              key={i}
              className="flex items-start gap-2.5 text-[12.5px]"
              style={{ color: 'rgba(255,255,255,0.48)', lineHeight: 1.55 }}
            >
              <span
                className="mt-1.5 shrink-0 rounded-full"
                style={{ width: 4, height: 4, background: 'rgba(0,106,78,0.55)' }}
              />
              {tip}
            </li>
          ))}
        </ul>
      </div>

      {hasActiveFilters && (
        <button
          onClick={onClearFilters}
          className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-[13px] font-semibold hover:opacity-88 transition-opacity"
          style={{ background: 'rgba(0,106,78,0.16)', color: '#4ADE80', border: '1px solid rgba(0,106,78,0.28)' }}
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Clear all filters
        </button>
      )}

    </div>
  )
}
