import { cn } from '@/lib/utils'
import { GlassCard } from './GlassCard'

function MinistryCard({ name, nameBn, acronym, documentCount, onClick, className }) {
  return (
    <GlassCard onClick={onClick} className={cn('p-4 group', className)}>
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-lg bg-bd-green/20 flex items-center justify-center text-bd-green font-bold text-xs group-hover:bg-bd-green/30 transition-colors shrink-0 text-center leading-tight px-1">
          {acronym}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-white leading-tight line-clamp-2">{name}</p>
          {nameBn && (
            <p className="text-xs font-bengali text-gray-400 mt-0.5 line-clamp-1">{nameBn}</p>
          )}
        </div>
      </div>
      <p className="text-xs text-gray-500">
        {(documentCount ?? 0).toLocaleString()} documents
      </p>
    </GlassCard>
  )
}

export { MinistryCard }
