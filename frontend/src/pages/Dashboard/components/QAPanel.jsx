import { motion } from 'motion/react'
import { ExternalLink, RotateCcw, AlertCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { GlassCard } from '@/components/common/GlassCard'

const TYPE_COLORS = {
  act:      'bg-purple-500/20 text-purple-300',
  circular: 'bg-blue-500/20   text-blue-300',
  policy:   'bg-teal-500/20   text-teal-300',
  gazette:  'bg-amber-500/20  text-amber-300',
  rule:     'bg-orange-500/20 text-orange-300',
  order:    'bg-indigo-500/20 text-indigo-300',
}

// Replace [1], [2] etc. with small green citation chips inline
function renderWithCitations(text) {
  if (!text) return null
  return text.split(/(\[\d+\])/).map((seg, i) => {
    const m = seg.match(/^\[(\d+)\]$/)
    return m ? (
      <span
        key={i}
        className="inline-flex items-center justify-center min-w-[14px] h-[14px] px-1 rounded bg-bd-green/25 text-bd-green text-[9px] font-bold mx-px align-middle leading-none"
      >
        {m[1]}
      </span>
    ) : (
      <span key={i}>{seg}</span>
    )
  })
}

function LoadingSkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="h-14 rounded-xl bg-white/5 border border-white/10" />
      <div className="h-32 rounded-xl bg-white/5 border border-white/10" />
      <div className="h-20 rounded-xl bg-white/5 border border-white/10" />
      <div className="h-28 rounded-xl bg-white/5 border border-white/10" />
    </div>
  )
}

function SourceItem({ source, index }) {
  const { t } = useTranslation()
  const typeColor = TYPE_COLORS[source.type] ?? 'bg-gray-500/20 text-gray-400'
  const relevance = source.relevance != null ? Math.round(source.relevance * 100) : null
  const dateLabel = source.date ? source.date.slice(0, 7) : null

  return (
    <div className="flex gap-3">
      {/* Citation number bubble */}
      <div className="shrink-0 mt-0.5">
        <span className="flex items-center justify-center h-5 w-5 rounded-full bg-bd-green/15 text-bd-green text-[10px] font-bold border border-bd-green/25">
          {index + 1}
        </span>
      </div>

      <GlassCard className="flex-1 p-3 space-y-2">
        {/* Ministry */}
        {source.ministry && (
          <p className="text-[10px] text-gray-500 uppercase tracking-widest leading-none">
            {source.ministry}
          </p>
        )}

        {/* Title */}
        <p className="text-sm font-medium text-white leading-snug">{source.title}</p>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-gray-500">
          {source.type && (
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${typeColor}`}>
              {source.type}
            </span>
          )}
          {source.page != null && <span>Page {source.page}</span>}
          {dateLabel && <span>{dateLabel}</span>}
          {relevance != null && (
            <span className="text-bd-green/60">{relevance}% relevant</span>
          )}
        </div>

        {/* Excerpt */}
        {source.excerpt && (
          <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed">
            "{source.excerpt}"
          </p>
        )}

        {/* Open document link */}
        {source.fileUrl && (
          <a
            href={source.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] text-bd-green hover:text-bd-green/80 transition-colors mt-0.5"
          >
            <ExternalLink className="h-3 w-3" />
            {t('qa.openDocument')}
          </a>
        )}
      </GlassCard>
    </div>
  )
}

export function QAPanel({ question, data, isLoading, error, onNewSearch }) {
  const { t } = useTranslation()

  if (isLoading) return <LoadingSkeleton />

  if (error) {
    return (
      <GlassCard className="p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-red-400">{error}</p>
            <button
              onClick={onNewSearch}
              className="mt-2 text-xs text-gray-400 hover:text-white transition-colors"
            >
              {t('qa.retry')}
            </button>
          </div>
        </div>
      </GlassCard>
    )
  }

  if (!data) return null

  const { answer, sources = [], took } = data
  const tookSec = took != null ? (took / 1000).toFixed(1) : null
  const topSource = sources[0]

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      {/* ── Your Question ─────────────────────────────────── */}
      <GlassCard className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1.5">
              {t('qa.yourQuestion')}
            </p>
            <p className="text-sm text-white font-medium leading-snug">
              &ldquo;{question}&rdquo;
            </p>
          </div>
          <button
            onClick={onNewSearch}
            className="shrink-0 flex items-center gap-1.5 text-[11px] text-gray-400 hover:text-white border border-white/10 hover:border-white/25 rounded-lg px-2.5 py-1.5 transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            {t('qa.newSearch')}
          </button>
        </div>
      </GlassCard>

      {/* ── Answer ────────────────────────────────────────── */}
      <GlassCard className="p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-[10px] text-gray-500 uppercase tracking-widest">
            {t('qa.answer')}
          </p>
          {tookSec && (
            <span className="text-[10px] text-gray-600">{tookSec}s</span>
          )}
        </div>
        <div className="text-sm text-gray-200 leading-relaxed">
          {renderWithCitations(answer)}
        </div>
      </GlassCard>

      {/* ── Relevant Section (top source excerpt as evidence) ── */}
      {topSource?.excerpt && (
        <GlassCard className="p-4 border-l-2 border-bd-green/40">
          <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-2.5">
            {t('qa.relevantSection')}
          </p>
          <blockquote className="text-sm text-gray-300 leading-relaxed italic">
            &ldquo;{topSource.excerpt}&rdquo;
          </blockquote>
          <p className="mt-2.5 text-[11px] text-gray-500">
            &mdash;&nbsp;{topSource.title}
            {topSource.page != null ? `, Page ${topSource.page}` : ''}
          </p>
        </GlassCard>
      )}

      {/* ── Sources ───────────────────────────────────────── */}
      {sources.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <p className="text-[10px] text-gray-500 uppercase tracking-widest">
              {t('qa.sources')}
            </p>
            <span className="text-[10px] text-gray-600">({sources.length})</span>
          </div>

          <div className="space-y-3">
            {sources.map((src, i) => (
              <motion.div
                key={src.id ?? i}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <SourceItem source={src} index={i} />
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  )
}
