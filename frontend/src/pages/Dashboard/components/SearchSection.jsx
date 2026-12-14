import { useState, useCallback } from 'react'
import { motion } from 'motion/react'
import { Search, Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { GlassCard } from '@/components/common/GlassCard'
import { MicButton } from '@/components/common/MicButton'
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder'

const FILTER_KEYS = ['acts', 'budget', 'circulars', 'education', 'health', 'labour']

export function SearchSection({ onSearch, isLoading = false }) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')

  const handleTranscript = useCallback((text) => {
    setQuery(text)
  }, [])

  const { recState, error, start, stop, clearError } = useVoiceRecorder({
    onTranscript: handleTranscript,
  })

  const submit = () => {
    if (query.trim() && !isLoading) onSearch?.(query.trim())
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <GlassCard className="p-4">
        {/* Input row */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder={t('search.placeholder')}
            className="w-full h-11 pl-10 pr-28 rounded-lg bg-white/5 border border-white/15 text-white placeholder:text-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-bd-green focus:border-transparent transition-all"
          />

          {/* Mic + Search button group */}
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            <MicButton recState={recState} onStart={start} onStop={stop} />
            <button
              onClick={submit}
              disabled={isLoading || !query.trim()}
              className="h-7 px-3 rounded-md bg-bd-green text-white text-xs font-medium hover:bg-bd-green/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5"
            >
              {isLoading && <Loader2 className="h-3 w-3 animate-spin" />}
              {t('search.button')}
            </button>
          </div>
        </div>

        {/* Voice status */}
        {recState === 'recording' && (
          <div className="mt-2 flex items-center gap-2 text-[11px] text-red-400">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse shrink-0" />
            {t('voice.recording')}
          </div>
        )}
        {recState === 'processing' && (
          <div className="mt-2 text-[11px] text-gray-400">{t('voice.processing')}</div>
        )}

        {/* Mic error */}
        {error && (
          <div className="mt-2 flex items-center justify-between text-[11px] text-red-400 bg-red-500/10 border border-red-500/20 rounded-md px-3 py-1.5">
            <span>{error}</span>
            <button
              type="button"
              onClick={clearError}
              className="ml-3 text-red-400/60 hover:text-red-400 leading-none text-base"
            >
              ×
            </button>
          </div>
        )}

        {/* Popular filter tags */}
        <div className="flex items-center gap-2 mt-3 flex-wrap">
          <span className="text-[11px] text-gray-500 shrink-0">{t('search.popular')}:</span>
          {FILTER_KEYS.map((key) => (
            <button
              key={key}
              onClick={() => setQuery(t(`search.filters.${key}`))}
              className="text-[11px] text-gray-400 hover:text-bd-green border border-white/10 hover:border-bd-green/40 bg-white/[0.03] hover:bg-bd-green/5 rounded-full px-3 py-0.5 transition-all"
            >
              {t(`search.filters.${key}`)}
            </button>
          ))}
        </div>
      </GlassCard>
    </motion.div>
  )
}
