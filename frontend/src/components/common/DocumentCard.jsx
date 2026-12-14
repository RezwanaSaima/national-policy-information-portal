import { FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GlassCard } from './GlassCard'
import { Badge } from '../ui/badge'

const TYPE_BADGE = {
  act:      'green',
  circular: 'secondary',
  policy:   'default',
  gazette:  'outline',
  rule:     'secondary',
  order:    'red',
}

function DocumentCard({
  title,
  titleBn,
  type,
  ministry,
  date,
  language,
  onClick,
  className,
}) {
  return (
    <GlassCard onClick={onClick} className={cn('p-4', className)}>
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-md bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
          <FileText className="h-4 w-4 text-gray-400" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
            {type && (
              <Badge variant={TYPE_BADGE[type] ?? 'outline'} className="capitalize">
                {type}
              </Badge>
            )}
            {language && (
              <Badge variant="secondary" className="uppercase text-[10px]">
                {language}
              </Badge>
            )}
          </div>
          <h3 className="text-sm font-medium text-white line-clamp-2 leading-snug">{title}</h3>
          {titleBn && (
            <p className="text-xs font-bengali text-gray-400 mt-0.5 line-clamp-1">{titleBn}</p>
          )}
          <div className="flex items-center gap-1.5 mt-2 text-xs text-gray-500">
            {ministry && <span className="truncate">{ministry}</span>}
            {ministry && date && <span>·</span>}
            {date && <span className="whitespace-nowrap">{date}</span>}
          </div>
        </div>
      </div>
    </GlassCard>
  )
}

export { DocumentCard }
