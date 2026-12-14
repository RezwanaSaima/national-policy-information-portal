import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ExternalLink } from 'lucide-react'
import { SectionShell, StatusBadge } from '../components/SectionShell'

const TYPE_COLORS = {
  act:      'bg-purple-500/15 text-purple-300 border-purple-500/25',
  circular: 'bg-blue-500/15   text-blue-300   border-blue-500/25',
  policy:   'bg-teal-500/15   text-teal-300   border-teal-500/25',
  gazette:  'bg-amber-500/15  text-amber-300  border-amber-500/25',
  rule:     'bg-orange-500/15 text-orange-300 border-orange-500/25',
  order:    'bg-indigo-500/15 text-indigo-300 border-indigo-500/25',
}

const ALL_TYPES = ['all', 'act', 'circular', 'policy', 'gazette', 'rule', 'order']

const TH = ({ children }) => (
  <th className="px-3 py-2.5 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
    {children}
  </th>
)

export function DocumentsSection() {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ['documents'],
    queryFn: () => fetch('/api/v1/documents').then((r) => r.json()),
  })

  const filtered = documents.filter((d) => {
    const matchType = typeFilter === 'all' || d.type === typeFilter
    const matchSearch =
      !search.trim() ||
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      (d.ministry ?? '').toLowerCase().includes(search.toLowerCase())
    return matchType && matchSearch
  })

  return (
    <SectionShell
      title="Documents"
      description="Official government documents registered in the portal. Documents with a file URL can be ingested into the RAG pipeline."
      stat={`${documents.length} total`}
    >
      {/* Filter row */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title or ministry…"
          className="h-8 px-3 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs text-white placeholder:text-gray-600 focus:outline-none focus:ring-1 focus:ring-bd-green w-56"
        />
        <div className="flex items-center gap-1">
          {ALL_TYPES.map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-2 py-1 rounded text-[10px] font-medium capitalize transition-colors border ${
                typeFilter === t
                  ? 'bg-bd-green/15 text-bd-green border-bd-green/25'
                  : 'text-gray-500 border-white/[0.08] hover:text-gray-300 hover:bg-white/[0.04]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl overflow-hidden border border-white/[0.07]">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-white/[0.04] border-b border-white/[0.07]">
              <TH>#</TH>
              <TH>Title</TH>
              <TH>Ministry</TH>
              <TH>Type</TH>
              <TH>Date</TH>
              <TH>File</TH>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {isLoading
              ? [...Array(6)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-3 py-3">
                      <div className="h-3.5 bg-white/[0.04] rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              : filtered.map((doc, i) => {
                  const typeCls = TYPE_COLORS[doc.type] ?? 'bg-gray-500/10 text-gray-400 border-gray-500/20'
                  return (
                    <tr key={doc.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-3 py-2.5 text-gray-600 tabular-nums">{i + 1}</td>
                      <td className="px-3 py-2.5 max-w-xs">
                        <p className="text-gray-200 leading-snug truncate">{doc.title}</p>
                        {doc.titleBn && (
                          <p className="text-[10px] text-gray-600 truncate font-bengali mt-0.5">
                            {doc.titleBn}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-gray-400 max-w-[160px]">
                        <span className="truncate block">{doc.ministry}</span>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-medium capitalize ${typeCls}`}>
                          {doc.type}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-gray-500 tabular-nums whitespace-nowrap">
                        {doc.date ?? '—'}
                      </td>
                      <td className="px-3 py-2.5">
                        {doc.fileUrl ? (
                          <a
                            href={doc.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-bd-green hover:text-bd-green/80 transition-colors"
                          >
                            <ExternalLink className="h-2.5 w-2.5" />
                            Open
                          </a>
                        ) : (
                          <span className="text-gray-700">—</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
          </tbody>
        </table>
      </div>
    </SectionShell>
  )
}
