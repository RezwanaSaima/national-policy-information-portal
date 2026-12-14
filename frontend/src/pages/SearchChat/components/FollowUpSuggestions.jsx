import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

export function FollowUpSuggestions({ followUps, onSelect }) {
  const { i18n } = useTranslation()
  const isBn = i18n.language === 'bn'

  if (!followUps?.length) return null

  return (
    <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(0,0,0,0.09)' }}>
      <p
        className="text-[9px] font-semibold tracking-widest uppercase mb-2.5"
        style={{ color: '#6B7280' }}
      >
        {isBn ? 'সম্পর্কিত প্রশ্ন' : 'Related Questions'}
      </p>
      <div className="flex flex-col gap-1.5">
        {followUps.slice(0, 4).map((q, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onSelect?.(q)}
            className={cn(
              'group flex items-center gap-2.5 text-left rounded-lg px-3 py-2 transition-all duration-150',
              'hover:border-opacity-100',
              isBn ? 'font-bengali' : '',
            )}
            style={{
              background: 'rgba(0,106,78,0.06)',
              border: '1px solid rgba(0,106,78,0.16)',
              color: '#1F2937',
              fontSize: isBn ? '12px' : '12.5px',
              lineHeight: isBn ? 1.80 : 1.55,
            }}
          >
            <ArrowRight
              className="w-3 h-3 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
              style={{ color: '#006A4E', opacity: 0.65 }}
              aria-hidden="true"
            />
            {q}
          </button>
        ))}
      </div>
    </div>
  )
}
