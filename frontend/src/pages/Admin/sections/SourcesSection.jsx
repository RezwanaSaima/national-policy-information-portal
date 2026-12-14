import { useQuery } from '@tanstack/react-query'
import { ExternalLink } from 'lucide-react'
import { SectionShell, StatusBadge } from '../components/SectionShell'

const TH = ({ children }) => (
  <th className="px-3 py-2.5 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
    {children}
  </th>
)

export function SourcesSection() {
  const { data: ministries = [], isLoading } = useQuery({
    queryKey: ['ministries'],
    queryFn: () => fetch('/api/v1/ministries').then((r) => r.json()),
  })

  const sources = ministries.filter((m) => m.website)

  return (
    <SectionShell
      title="Official Sources"
      description="Government ministry websites registered as document sources. All sources use verified .gov.bd domains."
      stat={`${sources.length} sources`}
    >
      <div className="rounded-xl overflow-hidden border border-white/[0.07]">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-white/[0.04] border-b border-white/[0.07]">
              <TH>Ministry</TH>
              <TH>Website URL</TH>
              <TH>Domain</TH>
              <TH>Status</TH>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {isLoading
              ? [...Array(8)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={4} className="px-3 py-3">
                      <div className="h-3.5 bg-white/[0.04] rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              : sources.map((m) => (
                  <tr key={m.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="px-3 py-2.5">
                      <div>
                        <p className="text-gray-200">{m.name}</p>
                        <p className="text-[10px] text-gray-600 mt-0.5 font-bengali">{m.nameBn}</p>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <a
                        href={m.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-bd-green hover:text-bd-green/80 transition-colors"
                      >
                        {m.website}
                        <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                      </a>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="font-mono text-[10px] text-gray-500">
                        {new URL(m.website).hostname}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <StatusBadge status="active" />
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </SectionShell>
  )
}
