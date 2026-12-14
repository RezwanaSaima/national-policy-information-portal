import { useQuery } from '@tanstack/react-query'
import { Rss, Clock } from 'lucide-react'
import { SectionShell, StatusBadge, EmptyState } from '../components/SectionShell'
import { adminFetch } from '@/lib/adminFetch'

export function CrawlersSection() {
  const { data: ministries = [], isLoading: miniLoading } = useQuery({
    queryKey: ['ministries'],
    queryFn: () => fetch('/api/v1/ministries').then((r) => r.json()),
  })

  const { data: crawlerData, isLoading: crawlerLoading } = useQuery({
    queryKey: ['admin-crawlers'],
    queryFn: () => adminFetch('/api/v1/admin/crawlers').then((r) => r.json()),
  })

  const isLoading = miniLoading || crawlerLoading
  const configuredIds = new Set(crawlerData?.configured ?? [])

  const crawlerMinistries = ministries.filter((m) => configuredIds.has(m.id))

  return (
    <SectionShell
      title="Crawlers"
      description="Web crawlers configured for government ministry portals. Each crawler performs BFS traversal, extracts PDFs and policy pages, and detects content changes."
      stat={`${configuredIds.size} configured`}
    >
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-20 rounded-xl bg-white/[0.03] border border-white/[0.07] animate-pulse" />
          ))}
        </div>
      ) : crawlerMinistries.length === 0 ? (
        <EmptyState
          icon={Rss}
          title="No crawlers configured"
          body="Add crawl configs to rag-service/ingest/metadata.py to start ingesting ministry websites."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {crawlerMinistries.map((m) => (
            <div
              key={m.id}
              className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-white truncate">{m.name}</p>
                  <p className="text-[10px] text-gray-600 font-mono mt-0.5">{m.id}</p>
                </div>
                <StatusBadge status="configured" />
              </div>

              {m.website && (
                <p className="text-[10px] text-gray-500 truncate">{m.website}</p>
              )}

              <div className="flex items-center gap-3 text-[10px] text-gray-600">
                <span className="flex items-center gap-1">
                  <Clock className="h-2.5 w-2.5" />
                  Never crawled
                </span>
                <span>0 pages</span>
                <span>0 chunks</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-2 rounded-lg bg-white/[0.02] border border-white/[0.07] px-4 py-3">
        <p className="text-[10px] text-gray-500">
          <span className="text-gray-300 font-medium">To start crawling:</span>
          {' '}run{' '}
          <code className="text-bd-green font-mono bg-bd-green/10 px-1 rounded">
            python crawl_cli.py crawl --ministry &lt;id&gt;
          </code>
          {' '}from{' '}
          <code className="text-gray-400 font-mono">rag-service/</code>
        </p>
      </div>
    </SectionShell>
  )
}
