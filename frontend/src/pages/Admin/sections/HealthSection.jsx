import { useQuery } from '@tanstack/react-query'
import { Activity, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { SectionShell } from '../components/SectionShell'

function ServiceCard({ name, description, status, detail }) {
  const states = {
    checking: { icon: Activity,     cls: 'text-gray-400',   bg: 'bg-gray-500/10   border-gray-500/20',  label: 'Checking…' },
    up:        { icon: CheckCircle, cls: 'text-green-400',  bg: 'bg-green-500/10  border-green-500/20', label: 'Operational' },
    ok:        { icon: CheckCircle, cls: 'text-green-400',  bg: 'bg-green-500/10  border-green-500/20', label: 'Operational' },
    degraded:  { icon: AlertCircle, cls: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20',label: 'Degraded' },
    down:      { icon: XCircle,     cls: 'text-red-400',    bg: 'bg-red-500/10    border-red-500/20',   label: 'Down' },
    red:       { icon: XCircle,     cls: 'text-red-400',    bg: 'bg-red-500/10    border-red-500/20',   label: 'Down' },
  }
  const s = states[status] ?? states.checking
  const Icon = s.icon

  return (
    <div className={`rounded-xl border ${s.bg} p-4 space-y-3`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-white">{name}</p>
          <p className="text-[10px] text-gray-500 mt-0.5">{description}</p>
        </div>
        <Icon className={`h-4 w-4 shrink-0 ${s.cls}`} />
      </div>
      <div className="pt-2 border-t border-white/[0.06]">
        <span className={`text-[10px] font-medium ${s.cls}`}>{s.label}</span>
        {detail && <p className="text-[10px] text-gray-600 mt-0.5">{detail}</p>}
      </div>
    </div>
  )
}

export function HealthSection() {
  const { data: ragHealth, isLoading: ragLoading } = useQuery({
    queryKey: ['rag-health'],
    queryFn: () => fetch('/rag/api/v1/health').then((r) => r.json()),
    retry: 1,
    staleTime: 15_000,
    refetchInterval: 30_000,
  })

  const { data: adminStats, isLoading: statsLoading } = useQuery({
    queryKey: ['rag-admin-stats'],
    queryFn: () => fetch('/rag/api/v1/admin/stats').then((r) => r.json()),
    retry: 1,
    staleTime: 30_000,
  })

  // Gateway health: use ministries endpoint as a proxy ping
  const { data: gwPing, isLoading: gwLoading } = useQuery({
    queryKey: ['gateway-ping'],
    queryFn: () => fetch('/api/v1/ministries').then((r) => ({ ok: r.ok })),
    retry: 1,
    staleTime: 15_000,
    refetchInterval: 30_000,
  })

  const gatewayStatus = gwLoading ? 'checking' : gwPing?.ok ? 'up' : 'down'
  const ragStatus     = ragLoading ? 'checking' : ragHealth?.status ?? 'down'
  const qdrantStatus  = ragLoading ? 'checking' : (ragHealth?.checks?.qdrant === 'ok' ? 'up' : ragHealth?.checks?.qdrant ?? 'down')
  const groqStatus    = statsLoading ? 'checking' : (adminStats?.groq_configured ? 'up' : 'degraded')

  return (
    <SectionShell
      title="System Health"
      description="Live status of all NPIP services. Refreshes every 30 seconds."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <ServiceCard
          name="Gateway"
          description="Fastify API gateway · port 4000"
          status={gatewayStatus}
          detail={gatewayStatus === 'up' ? '39 ministries · 15 documents served' : undefined}
        />
        <ServiceCard
          name="RAG Service"
          description="FastAPI + LangGraph · port 8000"
          status={ragStatus}
          detail={ragStatus !== 'checking' ? `v${ragHealth?.version ?? '?'} · ${ragHealth?.service ?? ''}` : undefined}
        />
        <ServiceCard
          name="Qdrant"
          description="Vector store · port 6333"
          status={qdrantStatus}
          detail={
            adminStats?.collection?.vectors_count != null
              ? `${adminStats.collection.vectors_count.toLocaleString()} vectors in ${adminStats.collection.name}`
              : ragHealth?.checks?.collection
          }
        />
        <ServiceCard
          name="Groq (LLM + Whisper)"
          description="llama-3.1-70b-versatile + whisper-large-v3"
          status={groqStatus}
          detail={groqStatus === 'degraded' ? 'Set GROQ_API_KEY in rag-service/.env' : 'API key configured'}
        />
      </div>

      {/* Model summary */}
      {adminStats && (
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest mb-3">Loaded Models</p>
          <div className="space-y-2">
            {[
              { label: 'Embedder',  value: adminStats.embedder },
              { label: 'Reranker',  value: adminStats.reranker },
              { label: 'Generator', value: 'llama-3.1-70b-versatile (Groq)' },
              { label: 'Whisper',   value: 'whisper-large-v3 (Groq)' },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between text-xs">
                <span className="text-gray-500">{label}</span>
                <code className="text-gray-300 font-mono text-[10px]">{value}</code>
              </div>
            ))}
          </div>
        </div>
      )}
    </SectionShell>
  )
}
