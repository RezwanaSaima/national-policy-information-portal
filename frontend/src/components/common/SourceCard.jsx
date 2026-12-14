import { cn } from '@/lib/utils'
import { GlassCard } from './GlassCard'

function SourceCard({ title, excerpt, page, score, onClick, className }) {
  const relevance = score != null ? Math.round(score * 100) : null

  return (
    <GlassCard
      onClick={onClick}
      className={cn('p-3 border-l-2 border-bd-green/50', className)}
    >
      <p className="text-xs font-medium text-bd-green truncate">{title}</p>
      {excerpt && (
        <p className="mt-1.5 text-xs text-gray-300 line-clamp-3 leading-relaxed">{excerpt}</p>
      )}
      <div className="mt-2 flex items-center gap-3 text-[11px] text-gray-500">
        {page != null      && <span>Page {page}</span>}
        {relevance != null && <span>Relevance {relevance}%</span>}
      </div>
    </GlassCard>
  )
}

export { SourceCard }
