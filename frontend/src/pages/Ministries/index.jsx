import { useState, useMemo } from 'react'
import { AppShell } from '@/components/layout'
import { Building2, Search } from 'lucide-react'
import { ministries } from '@/pages/Dashboard/data/ministries'
import { MinistryCard } from './components/MinistryCard'

export default function MinistriesExplorer() {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return ministries
    return ministries.filter(m =>
      m.name.toLowerCase().includes(q) ||
      m.nameBn.includes(q) ||
      m.shortDescription.toLowerCase().includes(q) ||
      m.acronym.toLowerCase().includes(q) ||
      (m.categories ?? []).some(c => c.labelEn.toLowerCase().includes(q)) ||
      (m.policyTopics ?? []).some(t => t.en.toLowerCase().includes(q))
    )
  }, [query])

  const totalDocs = ministries.reduce((sum, m) => sum + (m.documentCount ?? 0), 0)

  return (
    <AppShell>
      <div className="overflow-y-auto h-full scrollbar-thin">
        <div className="px-6 py-8 max-w-7xl mx-auto">

          {/* Page header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-1.5">
              <div
                className="flex items-center justify-center rounded-xl shrink-0"
                style={{
                  width:      40,
                  height:     40,
                  background: 'rgba(0,106,78,0.14)',
                  border:     '1px solid rgba(0,106,78,0.22)',
                }}
              >
                <Building2 className="w-5 h-5" style={{ color: '#4ADE80' }} aria-hidden="true" />
              </div>
              <div>
                <h1 className="font-bold" style={{ color: '#F0F4F8', fontSize: '22px', lineHeight: 1.2 }}>
                  Ministry Explorer
                </h1>
                <p style={{ color: 'rgba(255,255,255,0.36)', fontSize: '13px' }}>
                  {ministries.length} ministries · {totalDocs.toLocaleString()} policy documents indexed
                </p>
              </div>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative mb-8 max-w-lg">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
              style={{ color: 'rgba(255,255,255,0.28)' }}
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="Search ministries, policy areas, document types…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl text-[13px] outline-none"
              style={{
                background:  'rgba(255,255,255,0.05)',
                border:      '1px solid rgba(255,255,255,0.10)',
                color:       '#F0F4F8',
                caretColor:  '#4ADE80',
              }}
            />
          </div>

          {/* Results count when filtering */}
          {query.trim() && (
            <p
              className="mb-5 text-[12px]"
              style={{ color: 'rgba(255,255,255,0.32)' }}
            >
              {filtered.length === 0
                ? 'No ministries match your search'
                : `${filtered.length} ${filtered.length === 1 ? 'ministry' : 'ministries'} found`}
            </p>
          )}

          {/* Ministry grid: 3-col → 2-col → 1-col */}
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map(ministry => (
                <MinistryCard key={ministry.id} ministry={ministry} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <Building2 className="w-10 h-10" style={{ color: 'rgba(255,255,255,0.12)' }} aria-hidden="true" />
              <p style={{ color: 'rgba(255,255,255,0.28)', fontSize: '14px' }}>
                No ministries match &ldquo;{query}&rdquo;
              </p>
              <button
                className="text-[12px] font-medium"
                style={{ color: '#4ADE80' }}
                onClick={() => setQuery('')}
              >
                Clear search
              </button>
            </div>
          )}

        </div>
      </div>
    </AppShell>
  )
}
