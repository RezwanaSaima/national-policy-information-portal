import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FileSearch, X } from 'lucide-react'
import { AppShell }           from '@/components/layout'
import { DocumentSearchBar }  from './components/DocumentSearchBar'
import { FilterPanel }        from './components/FilterPanel'
import { DocumentCard }       from './components/DocumentCard'
import { SkeletonCard }       from './components/SkeletonCard'
import { EmptyState }         from './components/EmptyState'
import { useDocumentSearch }  from './hooks/useDocumentSearch'

/* ── Default filter state ────────────────────────────────────────────────── */

const DEFAULT_FILTERS = {
  ministry:  'all',
  docType:   'all',
  dateRange: 'all',
  language:  'both',
}

/* ── Prompt state (nothing searched yet) ────────────────────────────────── */

function PromptState() {
  return (
    <div className="flex flex-col items-center justify-center h-full py-16 px-8 text-center">
      <div
        className="flex items-center justify-center rounded-2xl mb-5"
        style={{
          width:      64,
          height:     64,
          background: 'rgba(0,106,78,0.12)',
          border:     '1px solid rgba(0,106,78,0.22)',
        }}
      >
        <FileSearch className="w-7 h-7" style={{ color: 'rgba(74,222,128,0.60)' }} aria-hidden="true" />
      </div>
      <h2 className="font-semibold mb-2" style={{ color: '#E2E8F0', fontSize: '17px' }}>
        Search Bangladesh Government Documents
      </h2>
      <p className="max-w-sm" style={{ color: 'rgba(255,255,255,0.38)', fontSize: '13px', lineHeight: 1.7 }}>
        Enter keywords to find acts, circulars, gazette notifications, policy documents and more across all ministries.
      </p>
    </div>
  )
}

/* ── Main page ───────────────────────────────────────────────────────────── */

export default function DocumentsPage() {
  const [query,       setQuery]       = useState('')
  const [filters,     setFilters]     = useState(DEFAULT_FILTERS)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const { results, isLoading, hasSearched } = useDocumentSearch(query, filters)

  const hasActiveFilters = Object.keys(DEFAULT_FILTERS).some(k => filters[k] !== DEFAULT_FILTERS[k])
  const clearFilters     = () => setFilters(DEFAULT_FILTERS)

  return (
    <AppShell>
      {/*
        h-full + overflow-hidden fills MainContent's flex-allocated height
        and prevents double-scroll; each inner column manages its own scroll.
      */}
      <div className="flex flex-col h-full overflow-hidden">

        {/* ── Search bar ───────────────────────────────────────── */}
        <DocumentSearchBar
          query={query}
          onQueryChange={setQuery}
          resultCount={hasSearched && !isLoading ? results.length : null}
          isLoading={isLoading}
          onToggleFilters={() => setFiltersOpen(v => !v)}
          hasActiveFilters={hasActiveFilters}
        />

        {/* ── Body row ─────────────────────────────────────────── */}
        <div className="flex flex-1 overflow-hidden">

          {/* Desktop filter sidebar — 280px, hidden below lg */}
          <aside
            aria-label="Search filters"
            className="hidden lg:block shrink-0 overflow-y-auto scrollbar-thin"
            style={{
              width:       280,
              borderRight: '1px solid rgba(255,255,255,0.06)',
            }}
          >
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              hasActiveFilters={hasActiveFilters}
              onClear={clearFilters}
            />
          </aside>

          {/* Results column */}
          <section
            aria-label="Document results"
            className="flex-1 overflow-y-auto scrollbar-thin"
          >
            {!query.trim() ? (
              <PromptState />
            ) : isLoading ? (
              /* Skeleton cards while searching */
              <div className="p-5 space-y-4">
                {Array.from({ length: 5 }, (_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : hasSearched && results.length === 0 ? (
              <EmptyState
                query={query}
                hasActiveFilters={hasActiveFilters}
                onClearFilters={clearFilters}
              />
            ) : (
              <AnimatePresence initial={false}>
                <div className="p-5 space-y-4">
                  {results.map((doc, i) => (
                    <DocumentCard key={doc.id ?? i} document={doc} index={i} />
                  ))}
                </div>
              </AnimatePresence>
            )}
          </section>

        </div>
      </div>

      {/* ── Mobile filter drawer ──────────────────────────────── */}
      <AnimatePresence>
        {filtersOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              className="fixed inset-0 z-40 lg:hidden"
              style={{ background: 'rgba(0,0,0,0.60)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setFiltersOpen(false)}
              aria-hidden="true"
            />

            {/* Bottom sheet */}
            <motion.div
              key="drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Filters"
              className="fixed bottom-0 left-0 right-0 z-50 lg:hidden overflow-hidden"
              style={{
                maxHeight:    '82vh',
                background:   '#0C1929',
                borderTop:    '1px solid rgba(255,255,255,0.10)',
                borderRadius: '20px 20px 0 0',
              }}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 32 }}
            >
              {/* Drawer header */}
              <div
                className="flex items-center justify-between px-5 py-4 shrink-0"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}
              >
                <p className="font-semibold" style={{ color: '#F0F4F8', fontSize: '15px' }}>
                  Filters
                </p>
                <button
                  onClick={() => setFiltersOpen(false)}
                  className="flex items-center justify-center rounded-full"
                  style={{ width: 28, height: 28, background: 'rgba(255,255,255,0.07)' }}
                  aria-label="Close filters"
                >
                  <X className="w-4 h-4" style={{ color: 'rgba(255,255,255,0.55)' }} aria-hidden="true" />
                </button>
              </div>

              {/* Scrollable filter content */}
              <div className="overflow-y-auto scrollbar-thin" style={{ maxHeight: 'calc(82vh - 65px)' }}>
                <FilterPanel
                  filters={filters}
                  onChange={setFilters}
                  hasActiveFilters={hasActiveFilters}
                  onClear={clearFilters}
                  onApply={() => setFiltersOpen(false)}
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </AppShell>
  )
}
