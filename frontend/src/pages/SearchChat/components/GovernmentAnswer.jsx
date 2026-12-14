import { useState } from 'react'
import { motion } from 'motion/react'
import { ExternalLink, Clock, ChevronDown, ChevronUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { EvidenceStatus } from './EvidenceStatus'
import { FollowUpSuggestions } from './FollowUpSuggestions'
import { ministries } from '@/pages/Dashboard/data/ministries'

const MINISTRY_MAP = Object.fromEntries(ministries.map(m => [m.id, m]))

const TYPE_CONFIG = {
  act:      { label: 'Act',      bg: '#EDE9FE', color: '#5B21B6' },
  circular: { label: 'Circular', bg: '#DBEAFE', color: '#1D4ED8' },
  policy:   { label: 'Policy',   bg: '#D1FAE5', color: '#065F46' },
  gazette:  { label: 'Gazette',  bg: '#FEF3C7', color: '#92400E' },
  rule:     { label: 'Rule',     bg: '#FFE4E6', color: '#9F1239' },
  order:    { label: 'Order',    bg: '#E0E7FF', color: '#3730A3' },
}

/* ── Clickable citation chip ────────────────────────────────────────────── */

function CitationButton({ num, isActive, onClick }) {
  return (
    <sup>
      <button
        type="button"
        onClick={() => onClick?.(num - 1)}
        className="inline-flex items-center justify-center rounded font-bold transition-all duration-150"
        style={{
          minWidth:   '16px',
          height:     '15px',
          padding:    '0 3px',
          background: isActive ? '#006A4E'              : 'rgba(0,106,78,0.12)',
          color:      isActive ? '#FFFFFF'              : '#006A4E',
          fontSize:   '9px',
          border:     `1px solid ${isActive ? '#006A4E' : 'rgba(0,106,78,0.22)'}`,
          verticalAlign: 'super',
          lineHeight: '1',
          cursor:     'pointer',
          boxShadow:  isActive ? '0 0 0 2px rgba(0,106,78,0.22)' : 'none',
        }}
        aria-label={`View source ${num}`}
        aria-pressed={isActive}
      >
        {num}
      </button>
    </sup>
  )
}

function renderWithCitations(text, { onCitationClick, activeSourceIndex } = {}) {
  if (!text) return null
  return text.split(/(\[\d+\])/).map((seg, i) => {
    const m = seg.match(/^\[(\d+)\]$/)
    if (!m) return <span key={i}>{seg}</span>
    const num = parseInt(m[1], 10)
    return (
      <CitationButton
        key={i}
        num={num}
        isActive={activeSourceIndex === num - 1}
        onClick={onCitationClick}
      />
    )
  })
}

/* ── Mobile inline source item ───────────────────────────────────────────── */

function MobileSourceItem({ source, index, isBn }) {
  const tc = TYPE_CONFIG[source.type] ?? { label: source.type ?? 'Doc', bg: '#F3F4F6', color: '#374151' }
  const dateLabel = source.date ? source.date.slice(0, 7) : null

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ background: '#EFF6F4', border: '1px solid rgba(0,0,0,0.07)' }}
    >
      {/* Type strip */}
      <div
        className="flex items-center gap-2 px-3 py-1.5"
        style={{ background: tc.bg, borderBottom: `1px solid ${tc.color}18` }}
      >
        <span className="text-[8px] font-bold uppercase tracking-wider flex-1" style={{ color: tc.color }}>
          {tc.label}
        </span>
        <span
          className="flex items-center justify-center text-[8px] font-bold rounded-full"
          style={{ minWidth: '16px', height: '16px', background: `${tc.color}22`, color: tc.color }}
        >
          {index + 1}
        </span>
      </div>

      <div className="px-3 py-2.5">
        {source.ministry && (
          <p className="text-[8px] uppercase tracking-widest font-semibold mb-1" style={{ color: '#9CA3AF' }}>
            {source.ministry}
          </p>
        )}
        <p className="font-semibold leading-snug" style={{ color: '#0F172A', fontSize: '12px', lineHeight: 1.42 }}>
          {source.title}
        </p>
        {source.section && (
          <p className="mt-0.5" style={{ color: '#6B7280', fontSize: '11px', fontStyle: 'italic' }}>
            {source.section}
          </p>
        )}
        {source.excerpt && (
          <p className="mt-2 leading-relaxed line-clamp-2 pl-2.5" style={{ color: '#4B5563', fontSize: '11px', lineHeight: 1.7, borderLeft: '2px solid rgba(0,106,78,0.35)' }}>
            &ldquo;{source.excerpt}&rdquo;
          </p>
        )}
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center gap-2" style={{ fontSize: '10px', color: '#9CA3AF' }}>
            {dateLabel && <span>{dateLabel}</span>}
            {source.page != null && <span>p.&nbsp;{source.page}</span>}
          </div>
          <div className="flex items-center gap-2">
            {source.fileUrl ? (
              <a
                href={source.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-[10px] font-semibold"
                style={{ color: '#006A4E', textDecoration: 'none' }}
                aria-label={`Open ${source.title}`}
              >
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
                {isBn ? 'নথি' : 'PDF'}
              </a>
            ) : (
              <span style={{ fontSize: '10px', color: '#9CA3AF' }}>
                {isBn ? 'URL নেই' : 'No URL'}
              </span>
            )}
            {source.ministryUrl && (
              <a
                href={source.ministryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-[10px] font-medium"
                style={{ color: '#6B7280', textDecoration: 'none' }}
                aria-label={`Visit ${source.ministry ?? 'ministry'} website`}
              >
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
                {isBn ? 'ওয়েবসাইট' : 'Website'}
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Mobile sources section (inline, below xl) ───────────────────────────── */

function MobileSourceSection({ sources, isBn }) {
  const [expanded, setExpanded] = useState(false)
  if (!sources?.length) return null

  return (
    <div className="block xl:hidden mt-4 pt-4" style={{ borderTop: '1px solid rgba(0,0,0,0.09)' }}>
      <button
        type="button"
        onClick={() => setExpanded(e => !e)}
        className="w-full flex items-center justify-between py-1"
        aria-expanded={expanded}
      >
        <span className="text-[9px] font-semibold tracking-widest uppercase" style={{ color: '#6B7280' }}>
          {isBn ? `তথ্যসূত্র দলিল (${sources.length})` : `Source Documents (${sources.length})`}
        </span>
        {expanded
          ? <ChevronUp  className="w-3.5 h-3.5" style={{ color: '#9CA3AF' }} aria-hidden="true" />
          : <ChevronDown className="w-3.5 h-3.5" style={{ color: '#9CA3AF' }} aria-hidden="true" />
        }
      </button>

      {expanded && (
        <div className="mt-2.5 space-y-2">
          {sources.map((src, i) => (
            <MobileSourceItem key={src.id ?? i} source={src} index={i} isBn={isBn} />
          ))}
        </div>
      )}
    </div>
  )
}

/* ── Loading skeleton ───────────────────────────────────────────────────── */

function LoadingSkeleton() {
  return (
    <div
      className="rounded-[14px] overflow-hidden animate-pulse"
      style={{ background: '#F8FAFC', border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
    >
      <div className="px-5 py-3.5" style={{ background: '#006A4E' }}>
        <div className="h-3.5 w-44 rounded" style={{ background: 'rgba(255,255,255,0.22)' }} />
      </div>
      <div className="p-5 space-y-3">
        <div className="h-4 rounded" style={{ background: '#E5E7EB', width: '94%' }} />
        <div className="h-4 rounded" style={{ background: '#E5E7EB', width: '80%' }} />
        <div className="h-4 rounded" style={{ background: '#E5E7EB', width: '88%' }} />
        <div className="mt-5 h-3 rounded" style={{ background: '#E5E7EB', width: '38%' }} />
        <div className="h-3.5 rounded" style={{ background: '#E5E7EB', width: '72%' }} />
        <div className="h-3.5 rounded" style={{ background: '#E5E7EB', width: '65%' }} />
      </div>
    </div>
  )
}

function ErrorCard({ message }) {
  const { i18n } = useTranslation()
  const isBn = i18n.language === 'bn'
  return (
    <div
      className="rounded-[14px] p-5"
      style={{ background: '#FFF5F5', border: '1px solid rgba(220,38,38,0.14)', boxShadow: '0 2px 6px rgba(0,0,0,0.05)' }}
    >
      <p className="text-[13px] font-semibold text-red-700 mb-1.5">
        {isBn ? 'উত্তর পেতে সমস্যা হয়েছে' : 'Could not retrieve a response'}
      </p>
      <p className="text-[12px] text-red-500">{message}</p>
    </div>
  )
}

/* ── Main component ─────────────────────────────────────────────────────── */

export function GovernmentAnswer({ turn, onFollowUp, onCitationClick, activeSourceIndex }) {
  const { i18n } = useTranslation()
  const isBn = i18n.language === 'bn'

  if (turn.isLoading) return <LoadingSkeleton />
  if (turn.error)     return <ErrorCard message={turn.error} />
  if (!turn.answer)   return null

  const ministry = turn.ministry && turn.ministry !== 'all' ? MINISTRY_MAP[turn.ministry] : null
  const tookSec  = turn.took ? (turn.took / 1000).toFixed(1) : null
  const citeOpts = { onCitationClick, activeSourceIndex }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-[14px] overflow-hidden"
      style={{
        background:  '#F8FAFC',
        border:      '1px solid rgba(6,13,26,0.09)',
        boxShadow:   '0 2px 8px rgba(0,0,0,0.07), 0 0 0 1px rgba(0,0,0,0.03)',
      }}
    >
      {/* ── Header band ──────────────────────────────────────────── */}
      <div
        className="px-5 py-3 flex items-center justify-between gap-3"
        style={{ background: '#006A4E' }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-[10px] font-semibold text-white/85 tracking-wider uppercase shrink-0">
            {isBn ? 'আনুষ্ঠানিক প্রতিক্রিয়া' : 'Official Response'}
          </span>
          {ministry && (
            <span
              className="text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0"
              style={{ background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.28)', color: 'rgba(255,255,255,0.90)' }}
            >
              {ministry.acronym}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {tookSec && (
            <span className="flex items-center gap-1 text-[9px] text-white/48">
              <Clock className="w-2.5 h-2.5" aria-hidden="true" />
              {tookSec}s
            </span>
          )}
          {turn.evidenceStatus && <EvidenceStatus status={turn.evidenceStatus} />}
        </div>
      </div>

      <div className="p-5">

        {/* ── Direct answer text ─────────────────────────────────── */}
        <div
          className={cn('leading-relaxed', isBn ? 'font-bengali' : '')}
          style={{ color: '#111827', fontSize: isBn ? '15px' : '15px', lineHeight: isBn ? 1.95 : 1.72 }}
        >
          {renderWithCitations(turn.answer, citeOpts)}
        </div>

        {/* ── Key Points ─────────────────────────────────────────── */}
        {turn.keyPoints?.length > 0 && (
          <div className="mt-5">
            <p className="text-[9px] font-semibold tracking-widest uppercase mb-3" style={{ color: '#6B7280' }}>
              {isBn ? 'মূল বিষয়সমূহ' : 'Key Points'}
            </p>
            <ul className="space-y-2.5">
              {turn.keyPoints.map((pt, i) => (
                <li
                  key={i}
                  className={cn('flex items-start gap-2.5', isBn ? 'font-bengali' : '')}
                  style={{ color: '#1F2937', fontSize: isBn ? '13px' : '13.5px', lineHeight: isBn ? 1.82 : 1.62 }}
                >
                  <span
                    className="mt-[7px] shrink-0 w-1.5 h-1.5 rounded-full"
                    style={{ background: '#006A4E' }}
                    aria-hidden="true"
                  />
                  <span>{renderWithCitations(pt, citeOpts)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ── Policy References (clickable chips) ─────────────────── */}
        {turn.sources?.length > 0 && (
          <div className="mt-5 pt-4" style={{ borderTop: '1px solid rgba(0,0,0,0.08)' }}>
            <p className="text-[9px] font-semibold tracking-widest uppercase mb-2.5" style={{ color: '#6B7280' }}>
              {isBn ? 'নীতি তথ্যসূত্র' : 'Policy References'}
              <span className="ml-1.5 font-normal normal-case tracking-normal text-[10px]" style={{ color: '#9CA3AF' }}>
                ({turn.sources.length})
              </span>
            </p>
            <div className="flex flex-wrap gap-2">
              {turn.sources.map((src, i) => {
                const tc      = TYPE_CONFIG[src.type] ?? { label: src.type ?? 'Doc', bg: '#F3F4F6', color: '#374151' }
                const isChipActive = activeSourceIndex === i
                return (
                  <button
                    key={src.id ?? i}
                    type="button"
                    onClick={() => onCitationClick?.(i)}
                    className="flex items-center gap-1.5 rounded-full px-2.5 py-1 max-w-[220px] text-left transition-all duration-150"
                    style={{
                      background:  isChipActive ? '#F0FDF9' : '#F1F5F9',
                      border:      `1px solid ${isChipActive ? 'rgba(0,106,78,0.35)' : 'rgba(0,0,0,0.08)'}`,
                      boxShadow:   isChipActive ? '0 0 0 2px rgba(0,106,78,0.10)' : 'none',
                    }}
                    aria-pressed={isChipActive}
                    aria-label={`View source: ${src.title}`}
                  >
                    <span
                      className="flex items-center justify-center text-[8px] font-bold rounded-full shrink-0"
                      style={{ minWidth: '14px', height: '14px', background: tc.bg, color: tc.color }}
                    >
                      {i + 1}
                    </span>
                    <span className="text-[11px] truncate" style={{ color: '#374151' }} title={src.title}>
                      {src.title}
                    </span>
                    {src.fileUrl && (
                      <a
                        href={src.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0"
                        onClick={e => e.stopPropagation()}
                        aria-label={`Open ${src.title}`}
                      >
                        <ExternalLink className="w-3 h-3" style={{ color: '#9CA3AF' }} />
                      </a>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* ── Mobile source section (hidden on xl+ where panel shows them) */}
        <MobileSourceSection sources={turn.sources} isBn={isBn} />

        {/* ── Follow-up suggestions ─────────────────────────────── */}
        <FollowUpSuggestions followUps={turn.followUps} onSelect={onFollowUp} />
      </div>
    </motion.div>
  )
}
