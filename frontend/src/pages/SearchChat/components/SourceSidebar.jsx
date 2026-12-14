import { useEffect, useRef } from 'react'
import {
  ExternalLink, FileText, BookOpen, Newspaper, FileCheck,
  ClipboardList, ShieldCheck, Info, AlertTriangle,
} from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'

/* ── Document type metadata ─────────────────────────────────────────────── */

const TYPE_CONFIG = {
  act:      { Icon: BookOpen,      label: 'Act',      bg: '#EDE9FE', color: '#5B21B6', fg: '#7C3AED' },
  circular: { Icon: ClipboardList, label: 'Circular', bg: '#DBEAFE', color: '#1D4ED8', fg: '#3B82F6' },
  policy:   { Icon: FileCheck,     label: 'Policy',   bg: '#D1FAE5', color: '#065F46', fg: '#059669' },
  gazette:  { Icon: Newspaper,     label: 'Gazette',  bg: '#FEF3C7', color: '#92400E', fg: '#D97706' },
  rule:     { Icon: FileText,      label: 'Rule',     bg: '#FFE4E6', color: '#9F1239', fg: '#E11D48' },
  order:    { Icon: FileText,      label: 'Order',    bg: '#E0E7FF', color: '#3730A3', fg: '#6366F1' },
}

/* ── Trust level logic ─────────────────────────────────────────────────── */

function getTrustLevel(source) {
  const hasUrl     = !!source.fileUrl
  const hasExcerpt = !!source.excerpt
  const highRel    = (source.relevance ?? 0) > 0.75

  if (hasUrl && hasExcerpt && highRel) return 'verified'
  if (hasUrl && hasExcerpt)            return 'official'
  if (hasUrl)                          return 'document'
  if (hasExcerpt)                      return 'reference'
  return null
}

function TrustBadge({ source }) {
  const { i18n } = useTranslation()
  const isBn = i18n.language === 'bn'
  const level = getTrustLevel(source)

  if (level === 'verified') {
    return (
      <span className="inline-flex items-center gap-1 text-[9px] font-semibold" style={{ color: '#006A4E' }}>
        <ShieldCheck className="w-3 h-3" aria-hidden="true" />
        {isBn ? 'যাচাইকৃত উৎস' : 'Verified source'}
      </span>
    )
  }
  if (level === 'official' || level === 'document') {
    return (
      <span className="inline-flex items-center gap-1 text-[9px] font-medium" style={{ color: '#16A34A' }}>
        <ShieldCheck className="w-3 h-3" aria-hidden="true" />
        {isBn ? 'সরকারি নথি' : 'Official document'}
      </span>
    )
  }
  if (level === 'reference') {
    return (
      <span className="inline-flex items-center gap-1 text-[9px] font-medium" style={{ color: '#6B7280' }}>
        <Info className="w-3 h-3" aria-hidden="true" />
        {isBn ? 'সরকারি তথ্যসূত্র' : 'Government reference'}
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 text-[9px]" style={{ color: '#B45309' }}>
      <AlertTriangle className="w-3 h-3" aria-hidden="true" />
      {isBn ? 'সীমিত যাচাই' : 'Limited verification'}
    </span>
  )
}

/* ── Relevance bar ─────────────────────────────────────────────────────── */

function RelevanceBar({ score }) {
  const pct = Math.round((score ?? 0) * 100)
  const barColor = pct > 75 ? '#006A4E' : pct > 50 ? '#D97706' : '#9CA3AF'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(0,0,0,0.07)' }}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: barColor }}
        />
      </div>
      <span className="text-[9px] font-medium tabular-nums w-8 text-right" style={{ color: '#6B7280' }}>
        {pct}%
      </span>
    </div>
  )
}

/* ── Source card ───────────────────────────────────────────────────────── */

function SourceCard({ source, index, isActive, cardRef }) {
  const { i18n } = useTranslation()
  const isBn  = i18n.language === 'bn'
  const conf  = TYPE_CONFIG[source.type] ?? { Icon: FileText, label: source.type ?? 'Document', bg: '#F3F4F6', color: '#374151', fg: '#6B7280' }
  const { Icon, label, bg, color, fg } = conf

  const dateLabel = source.date
    ? (() => { try { return new Date(source.date).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) } catch { return source.date.slice(0, 7) } })()
    : null

  return (
    <motion.div
      ref={cardRef}
      layout
      className="rounded-xl overflow-hidden"
      style={{
        background:  isActive ? '#F0FDF9' : '#FFFFFF',
        border:      `1px solid ${isActive ? 'rgba(0,106,78,0.28)' : 'rgba(0,0,0,0.07)'}`,
        borderLeft:  isActive ? '3px solid #006A4E' : '1px solid rgba(0,0,0,0.07)',
        boxShadow:   isActive
          ? '0 0 0 2px rgba(0,106,78,0.10), 0 2px 8px rgba(0,0,0,0.06)'
          : '0 1px 4px rgba(0,0,0,0.04)',
        transition: 'background 250ms ease, border 250ms ease, box-shadow 250ms ease',
      }}
    >
      {/* Type band */}
      <div
        className="flex items-center gap-2 px-3 py-2"
        style={{ background: bg, borderBottom: `1px solid ${color}18` }}
      >
        <Icon className="w-3 h-3 shrink-0" style={{ color: fg }} aria-hidden="true" />
        <span className="text-[9px] font-semibold uppercase tracking-wider flex-1" style={{ color }}>
          {label}
        </span>
        <span
          className="flex items-center justify-center text-[9px] font-bold rounded-full"
          style={{ minWidth: '18px', height: '18px', background: `${fg}22`, color: fg }}
        >
          {index + 1}
        </span>
      </div>

      <div className="p-3.5">

        {/* Ministry */}
        {source.ministry && (
          <p className="text-[9px] uppercase tracking-widest font-semibold mb-1.5" style={{ color: '#9CA3AF' }}>
            {source.ministry}
          </p>
        )}

        {/* Title */}
        <p
          className="font-semibold leading-snug mb-1"
          style={{ color: '#0F172A', fontSize: '12.5px', lineHeight: 1.42 }}
        >
          {source.title}
        </p>

        {/* Section */}
        {source.section && (
          <p className="mb-2.5" style={{ color: '#4B5563', fontSize: '11px', fontStyle: 'italic', lineHeight: 1.5 }}>
            {source.section}
          </p>
        )}

        {/* Excerpt — blockquote with green left rule */}
        {source.excerpt && (
          <blockquote
            className="my-3 pl-3 leading-relaxed"
            style={{
              color:      '#4B5563',
              fontSize:   '11px',
              lineHeight: 1.75,
              borderLeft: '2px solid rgba(0,106,78,0.38)',
              fontStyle:  'normal',
            }}
          >
            &ldquo;{source.excerpt}&rdquo;
          </blockquote>
        )}

        {/* Relevance bar */}
        {source.relevance != null && (
          <div className="mb-3">
            <p className="text-[9px] font-medium mb-1" style={{ color: '#9CA3AF' }}>
              {isBn ? 'প্রাসঙ্গিকতা' : 'Relevance'}
            </p>
            <RelevanceBar score={source.relevance} />
          </div>
        )}

        {/* Meta row: date · page · section reference */}
        {(dateLabel || source.page != null) && (
          <div className="flex items-center gap-3 mb-3" style={{ fontSize: '10px', color: '#9CA3AF' }}>
            {dateLabel && <span>{dateLabel}</span>}
            {source.page != null && (
              <span>{isBn ? `পৃষ্ঠা ${source.page}` : `Page ${source.page}`}</span>
            )}
          </div>
        )}

        {/* Trust indicator */}
        <div className="mb-3">
          <TrustBadge source={source} />
        </div>

        {/* Open document button — full width */}
        {source.fileUrl ? (
          <a
            href={source.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full rounded-lg py-2 text-[11px] font-semibold transition-all duration-150 hover:opacity-88"
            style={{
              background:   isActive ? '#006A4E' : '#EFF6F4',
              border:       `1px solid ${isActive ? '#006A4E' : 'rgba(0,106,78,0.22)'}`,
              color:        isActive ? '#FFFFFF' : '#006A4E',
              textDecoration: 'none',
            }}
            aria-label={`Open official document: ${source.title}`}
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            {isBn ? 'সরকারি নথি খুলুন' : 'Open Official Document'}
          </a>
        ) : (
          <div
            className="flex items-center justify-center gap-1.5 w-full rounded-lg py-2 text-[11px]"
            style={{ background: '#F9FAFB', border: '1px solid rgba(0,0,0,0.07)', color: '#9CA3AF' }}
          >
            {isBn ? 'URL পাওয়া যায়নি' : 'URL not available'}
          </div>
        )}

        {/* Ministry website link */}
        {source.ministryUrl && (
          <a
            href={source.ministryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full rounded-lg py-2 mt-2 text-[11px] font-medium transition-all duration-150 hover:opacity-88"
            style={{
              background:     '#F8FAFC',
              border:         '1px solid rgba(0,0,0,0.10)',
              color:          '#374151',
              textDecoration: 'none',
            }}
            aria-label={`Visit ${source.ministry ?? 'ministry'} website`}
          >
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
            {isBn ? 'মন্ত্রণালয়ের ওয়েবসাইট' : 'Ministry Website'}
          </a>
        )}
      </div>
    </motion.div>
  )
}

/* ── Main sidebar component ────────────────────────────────────────────── */

export function SourceSidebar({ turns, activeTurnId, activeSourceIndex }) {
  const { i18n } = useTranslation()
  const isBn     = i18n.language === 'bn'
  const cardRefs = useRef([])

  // Which turn's sources to display: citation-active turn → last answered turn → none
  const activeTurn      = activeTurnId ? (turns ?? []).find(t => t.id === activeTurnId) : null
  const lastAnsweredTurn = [...(turns ?? [])].reverse().find(t => !t.isLoading && !t.error && t.sources?.length > 0)
  const displayTurn     = activeTurn ?? lastAnsweredTurn
  const sources         = displayTurn?.sources ?? []
  const showingCitation = !!(activeTurnId && activeTurn && activeSourceIndex != null)

  // Scroll the active source card into view whenever it changes
  useEffect(() => {
    if (activeSourceIndex != null && cardRefs.current[activeSourceIndex]) {
      cardRefs.current[activeSourceIndex].scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [activeSourceIndex, activeTurnId])

  // Reset refs array size on each render
  cardRefs.current = []

  return (
    <div className="flex flex-col h-full overflow-hidden">

      {/* Panel header */}
      <div
        className="px-4 py-3 border-b shrink-0"
        style={{ borderColor: 'rgba(255,255,255,0.06)' }}
      >
        <div className="flex items-center justify-between mb-0.5">
          <p className="text-[10px] font-semibold text-white/55 uppercase tracking-widest">
            {isBn ? 'তথ্যসূত্র দলিল' : 'Source Documents'}
          </p>
          {sources.length > 0 && (
            <span
              className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full"
              style={{ background: 'rgba(0,106,78,0.18)', color: '#4ADE80', border: '1px solid rgba(0,106,78,0.28)' }}
            >
              {sources.length}
            </span>
          )}
        </div>

        {/* Citation context hint */}
        {showingCitation && (
          <p className="text-[9px] text-white/28 mt-0.5">
            {isBn
              ? `উৎস [${activeSourceIndex + 1}] হাইলাইট করা হয়েছে`
              : `Source [${activeSourceIndex + 1}] highlighted — click any citation to switch`}
          </p>
        )}
      </div>

      {/* Source cards */}
      {sources.length > 0 ? (
        <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-3">
          {sources.map((src, i) => (
            <SourceCard
              key={src.id ?? i}
              source={src}
              index={i}
              isActive={activeSourceIndex === i}
              cardRef={el => { cardRefs.current[i] = el }}
            />
          ))}
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center px-5">
          <p
            className={`text-center text-white/22 leading-relaxed ${isBn ? 'font-bengali' : ''}`}
            style={{ fontSize: '12px', lineHeight: 1.72 }}
          >
            {(turns ?? []).length > 0
              ? (isBn ? 'কোনো নথি পাওয়া যায়নি।' : 'No source documents found for this response.')
              : (isBn ? 'প্রশ্ন করলে উৎস নথি এখানে দেখাবে।' : 'Source documents appear here\nafter you ask a question.')}
          </p>
        </div>
      )}
    </div>
  )
}
