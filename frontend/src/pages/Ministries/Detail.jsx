import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { AppShell } from '@/components/layout'
import {
  HardHat, GraduationCap, Leaf, Wheat, Stethoscope, Landmark,
  FileText, Building2, Scale, ArrowLeft, ArrowRight, ExternalLink,
  Search, MessageSquare, BookOpen, ClipboardList, FileCheck,
  Newspaper, Tag,
} from 'lucide-react'
import { getMinistry } from '@/pages/Dashboard/data/ministries'

/* ── Icon registry ──────────────────────────────────────────────────────── */

const ICON_MAP = {
  HardHat, GraduationCap, Leaf, Wheat, Stethoscope, Landmark,
  FileText, Building2, Scale,
}

/* ── Document type config ───────────────────────────────────────────────── */

const DOC_TYPE = {
  act:      { Icon: BookOpen,      label: 'Act',      color: '#7C3AED', bg: '#EDE9FE' },
  circular: { Icon: ClipboardList, label: 'Circular', color: '#1D4ED8', bg: '#DBEAFE' },
  policy:   { Icon: FileCheck,     label: 'Policy',   color: '#065F46', bg: '#D1FAE5' },
  gazette:  { Icon: Newspaper,     label: 'Gazette',  color: '#92400E', bg: '#FEF3C7' },
  rule:     { Icon: FileText,      label: 'Rule',     color: '#9F1239', bg: '#FFE4E6' },
}

/* ── Sub-components ─────────────────────────────────────────────────────── */

function SectionLabel({ children }) {
  return (
    <h2
      className="text-[10px] font-bold uppercase tracking-widest mb-3"
      style={{ color: 'rgba(255,255,255,0.30)' }}
    >
      {children}
    </h2>
  )
}

function RecentDocCard({ doc }) {
  const conf = DOC_TYPE[doc.type] ?? { Icon: FileText, label: 'Document', color: '#6B7280', bg: '#F3F4F6' }
  const { Icon: DocIcon, label, color } = conf
  const dateStr = doc.date
    ? new Date(doc.date).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
    : null

  return (
    <div
      className="flex items-start gap-3 rounded-xl px-4 py-3 transition-colors"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border:     '1px solid rgba(255,255,255,0.06)',
      }}
    >
      <DocIcon className="w-4 h-4 mt-0.5 shrink-0" style={{ color }} aria-hidden="true" />
      <div className="min-w-0">
        <p
          className="font-medium leading-snug"
          style={{ color: '#E2E8F0', fontSize: '13px', lineHeight: 1.45 }}
        >
          {doc.title}
        </p>
        <div className="flex items-center gap-3 mt-1">
          <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color }}>
            {label}
          </span>
          {dateStr && (
            <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.28)' }}>
              {dateStr}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

/* ── Detail page ────────────────────────────────────────────────────────── */

export default function MinistryDetail() {
  const { id }       = useParams()
  const navigate     = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  const ministry = getMinistry(id)

  /* Not found */
  if (!ministry) {
    return (
      <AppShell>
        <div className="flex flex-col items-center justify-center h-full gap-4">
          <Building2 className="w-12 h-12" style={{ color: 'rgba(255,255,255,0.16)' }} aria-hidden="true" />
          <p style={{ color: 'rgba(255,255,255,0.36)', fontSize: '15px' }}>Ministry not found</p>
          <button
            className="flex items-center gap-2 text-[13px] font-medium"
            style={{ color: '#4ADE80' }}
            onClick={() => navigate('/ministries')}
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to ministries
          </button>
        </div>
      </AppShell>
    )
  }

  const Icon = ICON_MAP[ministry.icon] ?? Building2

  const goToQA = (prefill) => {
    navigate('/search', {
      state: {
        selectedMinistry:  ministry.id,
        prefillQuestion:   prefill ?? undefined,
      },
    })
  }

  const handleSearchSubmit = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      goToQA(searchQuery.trim())
    }
  }

  return (
    <AppShell>
      <div className="overflow-y-auto h-full scrollbar-thin">
        <div className="px-6 py-8 max-w-5xl mx-auto">

          {/* Back nav */}
          <button
            className="flex items-center gap-2 mb-7 text-[12px] font-medium transition-opacity hover:opacity-70"
            style={{ color: 'rgba(255,255,255,0.36)' }}
            onClick={() => navigate('/ministries')}
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            All Ministries
          </button>

          {/* Ministry header */}
          <div className="flex items-start gap-5 mb-10">
            <div
              className="flex items-center justify-center rounded-2xl shrink-0 overflow-hidden"
              style={{
                width:      64,
                height:     64,
                background: `${ministry.accentColor}14`,
                border:     `2px solid ${ministry.accentColor}2C`,
              }}
            >
              {ministry.image ? (
                <img src={ministry.image} alt="" className="w-full h-full object-cover" />
              ) : (
                <Icon className="w-8 h-8" style={{ color: ministry.accentColor }} aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 mb-2 flex-wrap">
                <span
                  className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded"
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    color:      'rgba(255,255,255,0.34)',
                    border:     '1px solid rgba(255,255,255,0.09)',
                  }}
                >
                  {ministry.acronym}
                </span>
                {ministry.established && (
                  <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.25)' }}>
                    Est. {ministry.established}
                  </span>
                )}
                <span
                  className="text-[10px] font-semibold tabular-nums"
                  style={{ color: 'rgba(74,222,128,0.68)' }}
                >
                  {(ministry.documentCount ?? 0).toLocaleString()} documents
                </span>
              </div>
              <h1
                className="font-bold leading-tight mb-1"
                style={{ color: '#F0F4F8', fontSize: '20px' }}
              >
                {ministry.name}
              </h1>
              <p
                className="font-bengali"
                style={{ color: 'rgba(255,255,255,0.40)', fontSize: '15px' }}
              >
                {ministry.nameBn}
              </p>
            </div>
          </div>

          {/* Two-column body */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* ── Left / main column ── */}
            <div className="lg:col-span-2 space-y-9">

              {/* About */}
              <section>
                <SectionLabel>About</SectionLabel>
                <p
                  className="leading-relaxed"
                  style={{ color: 'rgba(255,255,255,0.58)', fontSize: '13.5px', lineHeight: 1.78 }}
                >
                  {ministry.description}
                </p>
                {ministry.website && (
                  <a
                    href={ministry.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 mt-3 text-[12px] font-medium hover:opacity-70 transition-opacity"
                    style={{ color: '#4ADE80' }}
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    Official Website
                  </a>
                )}
              </section>

              {/* Document search shortcut */}
              <section>
                <SectionLabel>Search Documents</SectionLabel>
                <div className="relative">
                  <Search
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
                    style={{ color: 'rgba(255,255,255,0.26)' }}
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    placeholder={`Search within ${ministry.acronym} policy documents…`}
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    onKeyDown={handleSearchSubmit}
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-[13px] outline-none"
                    style={{
                      background: 'rgba(255,255,255,0.05)',
                      border:     '1px solid rgba(255,255,255,0.09)',
                      color:      '#F0F4F8',
                      caretColor: '#4ADE80',
                    }}
                  />
                </div>
                <p className="mt-2 text-[11px]" style={{ color: 'rgba(255,255,255,0.22)' }}>
                  Press Enter to open Q&amp;A with this question pre-filled
                </p>
              </section>

              {/* Recent documents */}
              {(ministry.recentDocuments ?? []).length > 0 && (
                <section>
                  <SectionLabel>Recent Documents</SectionLabel>
                  <div className="space-y-2">
                    {ministry.recentDocuments.map((doc, i) => (
                      <RecentDocCard key={i} doc={doc} />
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* ── Right / sidebar column ── */}
            <div className="space-y-6">

              {/* Q&A CTA card */}
              <div
                className="rounded-2xl p-5"
                style={{
                  background: 'linear-gradient(135deg, rgba(0,106,78,0.20) 0%, rgba(0,106,78,0.09) 100%)',
                  border:     '1px solid rgba(0,106,78,0.28)',
                }}
              >
                <div
                  className="flex items-center justify-center rounded-xl mb-3"
                  style={{
                    width:      36,
                    height:     36,
                    background: 'rgba(0,106,78,0.22)',
                    border:     '1px solid rgba(0,106,78,0.32)',
                  }}
                >
                  <MessageSquare className="w-4 h-4" style={{ color: '#4ADE80' }} aria-hidden="true" />
                </div>
                <h3
                  className="font-semibold mb-1.5"
                  style={{ color: '#E2E8F0', fontSize: '14px' }}
                >
                  Ask a Policy Question
                </h3>
                <p
                  className="mb-4 leading-relaxed"
                  style={{ color: 'rgba(255,255,255,0.42)', fontSize: '12px' }}
                >
                  Use natural language to search {ministry.acronym} policy documents and get structured answers.
                </p>
                <button
                  onClick={() => goToQA()}
                  className="w-full flex items-center justify-center gap-2 rounded-lg py-2.5 text-[12.5px] font-semibold hover:opacity-88 transition-opacity"
                  style={{ background: '#006A4E', color: '#FFFFFF' }}
                >
                  Open Q&amp;A for {ministry.acronym}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              {/* Document categories */}
              {(ministry.categories ?? []).length > 0 && (
                <div>
                  <SectionLabel>Document Categories</SectionLabel>
                  <div className="space-y-2">
                    {ministry.categories.map(cat => (
                      <div
                        key={cat.id}
                        className="flex items-center justify-between rounded-lg px-3.5 py-2.5"
                        style={{
                          background: 'rgba(255,255,255,0.03)',
                          border:     '1px solid rgba(255,255,255,0.06)',
                        }}
                      >
                        <span style={{ color: 'rgba(255,255,255,0.54)', fontSize: '13px' }}>
                          {cat.labelEn}
                        </span>
                        <span
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-full tabular-nums"
                          style={{
                            background: 'rgba(0,106,78,0.13)',
                            color:      'rgba(74,222,128,0.70)',
                            border:     '1px solid rgba(0,106,78,0.20)',
                          }}
                        >
                          {cat.count.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Policy topics */}
              {(ministry.policyTopics ?? []).length > 0 && (
                <div>
                  <SectionLabel>Policy Topics</SectionLabel>
                  <div className="flex flex-wrap gap-2">
                    {ministry.policyTopics.map((topic, i) => (
                      <button
                        key={i}
                        onClick={() => goToQA(topic.en)}
                        className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full hover:opacity-80 transition-opacity"
                        style={{
                          background: 'rgba(255,255,255,0.04)',
                          color:      'rgba(255,255,255,0.42)',
                          border:     '1px solid rgba(255,255,255,0.08)',
                        }}
                        title={`Ask about ${topic.en}`}
                      >
                        <Tag className="w-2.5 h-2.5 opacity-55" aria-hidden="true" />
                        {topic.en}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2.5 text-[10px]" style={{ color: 'rgba(255,255,255,0.20)' }}>
                    Click a topic to open it in Q&amp;A
                  </p>
                </div>
              )}

            </div>
          </div>

        </div>
      </div>
    </AppShell>
  )
}
