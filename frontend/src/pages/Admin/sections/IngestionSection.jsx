import { useQuery } from '@tanstack/react-query'
import { Database, Cpu, CheckCircle, XCircle } from 'lucide-react'
import { SectionShell, StatusBadge } from '../components/SectionShell'
import { adminFetch } from '@/lib/adminFetch'

function StatCard({ label, value, sub, icon: Icon, status }) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="w-7 h-7 rounded-lg bg-white/[0.05] flex items-center justify-center">
          <Icon className="h-3.5 w-3.5 text-gray-400" />
        </div>
        {status && <StatusBadge status={status} />}
      </div>
      <p className="text-xl font-bold text-white tabular-nums">{value ?? '—'}</p>
      <p className="text-[10px] text-gray-500 mt-0.5">{label}</p>
      {sub && <p className="text-[10px] text-gray-600 mt-1 font-mono truncate">{sub}</p>}
    </div>
  )
}

export function IngestionSection() {
  const { data: ragStats, isLoading, error } = useQuery({
    queryKey: ['rag-admin-stats'],
    queryFn: () => adminFetch('/rag/api/v1/admin/stats').then((r) => r.json()),
    retry: 1,
    staleTime: 30_000,
  })

  const qdrantStatus = ragStats?.collection?.status ?? 'red'
  const vectorCount = ragStats?.collection?.vectors_count

  return (
    <SectionShell
      title="Ingestion"
      description="Vector store and embedding pipeline statistics. Vectors are produced by BGE-M3 (dense + sparse) and stored in a single Qdrant collection."
    >
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 rounded-xl bg-white/[0.03] border border-white/[0.07] animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-xs text-red-400">
          Could not reach RAG service. Make sure it is running on port 8000.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard
              label="Collection"
              value={ragStats?.collection?.name ?? '—'}
              icon={Database}
              status={qdrantStatus}
            />
            <StatCard
              label="Vectors Indexed"
              value={vectorCount != null ? vectorCount.toLocaleString() : '0'}
              sub={vectorCount === 0 ? 'No documents ingested yet' : 'chunks stored'}
              icon={Cpu}
            />
            <StatCard
              label="Embedding Model"
              value="BGE-M3"
              sub={ragStats?.embedder}
              icon={Cpu}
            />
            <StatCard
              label="Reranker Model"
              value="BGE-R v2"
              sub={ragStats?.reranker}
              icon={Cpu}
            />
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 space-y-2">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-3">Configuration</p>
            <div className="space-y-2">
              {[
                { label: 'Vector spaces',    value: 'dense (1024-dim) + sparse (BM25)' },
                { label: 'Fusion strategy',  value: 'Reciprocal Rank Fusion (RRF)' },
                { label: 'Language support', value: 'Bengali + English (multilingual)' },
                {
                  label: 'Groq LLM',
                  value: ragStats?.groq_configured ? 'Configured' : 'Not configured — set GROQ_API_KEY',
                  icon: ragStats?.groq_configured ? CheckCircle : XCircle,
                  iconCls: ragStats?.groq_configured ? 'text-green-400' : 'text-red-400',
                },
              ].map(({ label, value, icon: Icon, iconCls }) => (
                <div key={label} className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">{label}</span>
                  <span className="flex items-center gap-1 text-gray-300">
                    {Icon && <Icon className={`h-3 w-3 ${iconCls}`} />}
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-white/[0.02] border border-white/[0.07] px-4 py-3">
            <p className="text-[10px] text-gray-500">
              <span className="text-gray-300 font-medium">To ingest documents:</span>
              {' '}
              <code className="text-bd-green font-mono bg-bd-green/10 px-1 rounded">
                python ingest_cli.py ingest --dir docs/
              </code>
            </p>
          </div>
        </>
      )}
    </SectionShell>
  )
}
