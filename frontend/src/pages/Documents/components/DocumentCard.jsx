import { motion } from 'motion/react'
import {
  ExternalLink, FileText, BookOpen, ClipboardList,
  FileCheck, Newspaper, Calendar, Hash,
} from 'lucide-react'

/* ── Document type display config ───────────────────────────────────────── */

const TYPE_CONFIG = {
  act:      { Icon: BookOpen,      label: 'Act',      bg: '#EDE9FE', color: '#5B21B6', fg: '#7C3AED' },
  circular: { Icon: ClipboardList, label: 'Circular', bg: '#DBEAFE', color: '#1D4ED8', fg: '#3B82F6' },
  policy:   { Icon: FileCheck,     label: 'Policy',   bg: '#D1FAE5', color: '#065F46', fg: '#059669' },
  gazette:  { Icon: Newspaper,     label: 'Gazette',  bg: '#FEF3C7', color: '#92400E', fg: '#D97706' },
  rule:     { Icon: FileText,      label: 'Rule',     bg: '#FFE4E6', color: '#9F1239', fg: '#E11D48' },
  order:    { Icon: FileText,      label: 'Order',    bg: '#E0E7FF', color: '#3730A3', fg: '#6366F1' },
}

const DEFAULT_CONF = { Icon: FileText, label: 'Document', bg: '#F3F4F6', color: '#374151', fg: '#6B7280' }

function formatDate(dateStr) {
  if (!dateStr) return null
  try {
    return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  } catch {
    return dateStr.slice(0, 10)
  }
}

function RelevancePill({ score }) {
  if (score == null) return null
  const pct  = Math.round(score * 100)
  const color = pct > 75 ? '#4ADE80' : pct > 50 ? '#FACC15' : '#9CA3AF'
  return (
    <span
      className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full"
      style={{ background: `${color}18`, color, border: `1px solid ${color}30` }}
    >
      {pct}% match
    </span>
  )
}

/* ── DocumentCard ───────────────────────────────────────────────────────── */

export function DocumentCard({ document: doc, index }) {
  const conf          = TYPE_CONFIG[doc.type] ?? DEFAULT_CONF
  const { Icon, label, bg, color, fg } = conf
  const dateStr       = formatDate(doc.date)

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, delay: Math.min(index * 0.04, 0.32), ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl overflow-hidden"
      style={{
        background: 'rgba(255,255,255,0.04)',
        border:     '1px solid rgba(255,255,255,0.08)',
        boxShadow:  '0 2px 8px rgba(0,0,0,0.12)',
      }}
    >
      {/* Type band */}
      <div
        className="flex items-center gap-2 px-4 py-2.5"
        style={{ background: bg, borderBottom: `1px solid ${color}18` }}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" style={{ color: fg }} aria-hidden="true" />
        <span className="text-[9px] font-bold uppercase tracking-widest flex-1" style={{ color }}>
          {label}
        </span>
      </div>

      <div className="px-5 py-4">

        {/* Ministry */}
        {doc.ministry && (
          <p
            className="text-[9px] font-semibold uppercase tracking-widest mb-2"
            style={{ color: 'rgba(255,255,255,0.28)', letterSpacing: '0.08em' }}
          >
            {doc.ministry}
          </p>
        )}

        {/* Title */}
        <h3
          className="font-semibold leading-snug mb-3"
          style={{ color: '#F0F4F8', fontSize: '14.5px', lineHeight: 1.42 }}
        >
          {doc.title}
        </h3>

        {/* Section */}
        {doc.section && (
          <p
            className="mb-3"
            style={{ color: 'rgba(255,255,255,0.40)', fontSize: '12px', fontStyle: 'italic' }}
          >
            {doc.section}
          </p>
        )}

        {/* Excerpt */}
        {doc.excerpt && (
          <blockquote
            className="mb-4 pl-3 leading-relaxed"
            style={{
              borderLeft: '2px solid rgba(0,106,78,0.38)',
              color:      'rgba(255,255,255,0.56)',
              fontSize:   '12.5px',
              lineHeight: 1.78,
              fontStyle:  'normal',
            }}
          >
            &ldquo;{doc.excerpt}&rdquo;
          </blockquote>
        )}

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mb-4">
          {dateStr && (
            <span className="flex items-center gap-1.5 text-[11px]" style={{ color: 'rgba(255,255,255,0.32)' }}>
              <Calendar className="w-3 h-3 shrink-0" aria-hidden="true" />
              {dateStr}
            </span>
          )}
          {doc.page != null && (
            <span className="flex items-center gap-1.5 text-[11px]" style={{ color: 'rgba(255,255,255,0.32)' }}>
              <Hash className="w-3 h-3 shrink-0" aria-hidden="true" />
              Page {doc.page}
            </span>
          )}
          <RelevancePill score={doc.relevance} />
        </div>

        {/* Action row */}
        <div className="flex items-center justify-end">
          {doc.fileUrl ? (
            <a
              href={doc.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[12px] font-semibold hover:opacity-88 transition-opacity"
              style={{ background: '#006A4E', color: '#FFFFFF' }}
              aria-label={`Open document: ${doc.title}`}
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              Open Document
            </a>
          ) : (
            <span
              className="inline-flex items-center gap-1.5 text-[11px] px-3 py-2 rounded-lg"
              style={{
                background: 'rgba(255,255,255,0.04)',
                color:      'rgba(255,255,255,0.24)',
                border:     '1px solid rgba(255,255,255,0.07)',
              }}
            >
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
              URL not available
            </span>
          )}
        </div>

      </div>
    </motion.article>
  )
}
