import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Globe } from 'lucide-react'
import { SectionShell, StatusBadge } from '../components/SectionShell'

const CRAWL_IDS = new Set(['mof','mle','moef','moe','mohfw','moa','molaw','mopa','modmr','mocom'])

const TH = ({ children, right }) => (
  <th className={`px-3 py-2.5 text-[10px] font-semibold text-gray-500 uppercase tracking-widest ${right ? 'text-right' : 'text-left'}`}>
    {children}
  </th>
)

export function MinistriesSection() {
  const [search, setSearch] = useState('')

  const { data: ministries = [], isLoading } = useQuery({
    queryKey: ['ministries'],
    queryFn: () => fetch('/api/v1/ministries').then((r) => r.json()),
  })

  const filtered = search.trim()
    ? ministries.filter(
        (m) =>
          m.name.toLowerCase().includes(search.toLowerCase()) ||
          m.acronym.toLowerCase().includes(search.toLowerCase()),
      )
    : ministries

  return (
    <SectionShell
      title="Ministries"
      description="All registered Bangladesh government ministries. Ministries marked Configured have an active crawler in the pipeline."
      stat={`${ministries.length} total`}
    >
      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Filter by name or acronym…"
        className="w-full max-w-sm h-8 px-3 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs text-white placeholder:text-gray-600 focus:outline-none focus:ring-1 focus:ring-bd-green"
      />

      <div className="rounded-xl overflow-hidden border border-white/[0.07]">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-white/[0.04] border-b border-white/[0.07]">
              <TH>Acronym</TH>
              <TH>Ministry</TH>
              <TH>Bengali Name</TH>
              <TH right>Docs</TH>
              <TH>Crawler</TH>
              <TH>Website</TH>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {isLoading
              ? [...Array(10)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-3 py-3">
                      <div className="h-3.5 bg-white/[0.04] rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              : filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="px-3 py-2.5">
                      <span className="font-mono text-[10px] text-gray-400">{m.acronym}</span>
                    </td>
                    <td className="px-3 py-2.5 max-w-[240px]">
                      <span className="text-gray-200 leading-snug">{m.name}</span>
                    </td>
                    <td className="px-3 py-2.5 max-w-[200px]">
                      <span className="text-gray-500 font-bengali">{m.nameBn}</span>
                    </td>
                    <td className="px-3 py-2.5 text-right text-gray-400 tabular-nums">
                      {(m.documentCount || 0).toLocaleString()}
                    </td>
                    <td className="px-3 py-2.5">
                      <StatusBadge status={CRAWL_IDS.has(m.id) ? 'configured' : 'none'} />
                    </td>
                    <td className="px-3 py-2.5">
                      {m.website ? (
                        <a
                          href={m.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-bd-green hover:text-bd-green/80 transition-colors"
                        >
                          <Globe className="h-2.5 w-2.5" />
                          {new URL(m.website).hostname}
                        </a>
                      ) : (
                        <span className="text-gray-700">—</span>
                      )}
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </SectionShell>
  )
}
