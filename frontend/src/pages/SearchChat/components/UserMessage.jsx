import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

function formatTime(iso) {
  try { return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  catch { return '' }
}

export function UserMessage({ turn, number }) {
  const { i18n } = useTranslation()
  const isBn = i18n.language === 'bn'

  return (
    <div
      className="rounded-[10px] overflow-hidden"
      style={{
        background: 'rgba(8,18,34,0.72)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderLeft: '2px solid rgba(200,168,75,0.48)',
      }}
      aria-label={`Question ${number}`}
    >
      <div className="flex items-center justify-between px-4 pt-3 pb-1.5">
        <span className="text-[9px] font-semibold tracking-widest text-white/30 uppercase">
          {isBn ? 'আপনার প্রশ্ন' : 'Your Question'}
        </span>
        <span className="text-[10px] text-white/22">{formatTime(turn.timestamp)}</span>
      </div>
      <p
        className={cn('px-4 pb-4 text-white/82 font-medium leading-relaxed', isBn ? 'font-bengali' : '')}
        style={{ fontSize: isBn ? '15px' : '15px', lineHeight: isBn ? 1.80 : 1.58 }}
      >
        {turn.question}
      </p>
    </div>
  )
}
