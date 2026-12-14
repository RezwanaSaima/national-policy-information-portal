import { X } from 'lucide-react'
import { ministries } from '@/pages/Dashboard/data/ministries'

/* ── Shared sub-components ─────────────────────────────────────────────── */

function GroupLabel({ children }) {
  return (
    <p className="text-[9px] font-bold uppercase tracking-widest mb-2.5" style={{ color: 'rgba(255,255,255,0.28)' }}>
      {children}
    </p>
  )
}

function RadioRow({ value, current, onChange, label, sublabel, count }) {
  const active = value === current
  return (
    <button
      role="radio"
      aria-checked={active}
      onClick={() => onChange(value)}
      className="flex items-center gap-2.5 w-full text-left py-1.5 px-2 rounded-lg transition-colors"
      style={{ background: active ? 'rgba(0,106,78,0.14)' : 'transparent' }}
    >
      {/* Radio circle */}
      <span
        className="flex items-center justify-center rounded-full shrink-0"
        style={{
          width:       14,
          height:      14,
          border:      `2px solid ${active ? '#006A4E' : 'rgba(255,255,255,0.22)'}`,
          transition:  'border-color 150ms ease',
        }}
      >
        {active && (
          <span
            className="rounded-full"
            style={{ width: 6, height: 6, background: '#4ADE80' }}
          />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span
          className="block leading-tight"
          style={{
            color:    active ? '#F0F4F8' : 'rgba(255,255,255,0.52)',
            fontSize: sublabel ? '11.5px' : '13px',
            fontWeight: active ? 500 : 400,
          }}
        >
          {label}
        </span>
        {sublabel && (
          <span
            className="block leading-tight mt-0.5"
            style={{ color: 'rgba(255,255,255,0.28)', fontSize: '10px' }}
          >
            {sublabel}
          </span>
        )}
      </span>
      {count != null && (
        <span className="text-[9px] tabular-nums shrink-0" style={{ color: 'rgba(255,255,255,0.22)' }}>
          {count.toLocaleString()}
        </span>
      )}
    </button>
  )
}

function Divider() {
  return <div className="my-5" style={{ height: 1, background: 'rgba(255,255,255,0.06)' }} />
}

/* ── Doc type chips — single select ────────────────────────────────────── */

const DOC_TYPES = [
  { value: 'all',      label: 'All types' },
  { value: 'act',      label: 'Acts & Laws' },
  { value: 'circular', label: 'Circulars' },
  { value: 'gazette',  label: 'Gazettes' },
  { value: 'policy',   label: 'Policies' },
  { value: 'rule',     label: 'Rules' },
]

function TypeChips({ value, onChange }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Document type">
      {DOC_TYPES.map(t => {
        const active = t.value === value
        return (
          <button
            key={t.value}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(t.value)}
            className="text-[11px] px-2.5 py-1 rounded-full transition-all"
            style={{
              background: active ? 'rgba(0,106,78,0.20)' : 'rgba(255,255,255,0.04)',
              color:      active ? '#4ADE80'              : 'rgba(255,255,255,0.44)',
              border:     `1px solid ${active ? 'rgba(0,106,78,0.40)' : 'rgba(255,255,255,0.08)'}`,
              fontWeight: active ? 600 : 400,
            }}
          >
            {t.label}
          </button>
        )
      })}
    </div>
  )
}

/* ── Date range options ─────────────────────────────────────────────────── */

const DATE_OPTIONS = [
  { value: 'all',    label: 'All time' },
  { value: 'year',   label: 'Last 12 months' },
  { value: '3years', label: 'Last 3 years' },
  { value: '5years', label: 'Last 5 years' },
]

const LANGUAGE_OPTIONS = [
  { value: 'both', label: 'Both languages' },
  { value: 'en',   label: 'English only' },
  { value: 'bn',   label: 'Bengali (বাংলা)' },
]

/* ── FilterPanel ────────────────────────────────────────────────────────── */

export function FilterPanel({ filters, onChange, hasActiveFilters, onClear, onApply }) {
  const set = (key, val) => onChange(prev => ({ ...prev, [key]: val }))

  return (
    <div className="p-4 pb-6">

      {/* Clear + header row */}
      <div className="flex items-center justify-between mb-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.30)' }}>
          Filters
        </p>
        {hasActiveFilters && (
          <button
            onClick={onClear}
            className="flex items-center gap-1 text-[10px] font-medium transition-opacity hover:opacity-70"
            style={{ color: '#F87171' }}
            aria-label="Clear all filters"
          >
            <X className="w-3 h-3" aria-hidden="true" />
            Clear all
          </button>
        )}
      </div>

      {/* ── Ministry ── */}
      <div role="radiogroup" aria-label="Filter by ministry">
        <GroupLabel>Ministry</GroupLabel>
        <RadioRow
          value="all"
          current={filters.ministry}
          onChange={v => set('ministry', v)}
          label="All Ministries"
        />
        {ministries.map(m => (
          <RadioRow
            key={m.id}
            value={m.id}
            current={filters.ministry}
            onChange={v => set('ministry', v)}
            label={m.acronym}
            sublabel={m.name}
            count={m.documentCount}
          />
        ))}
      </div>

      <Divider />

      {/* ── Document type ── */}
      <GroupLabel>Document Type</GroupLabel>
      <TypeChips value={filters.docType} onChange={v => set('docType', v)} />

      <Divider />

      {/* ── Date range ── */}
      <div role="radiogroup" aria-label="Filter by date range">
        <GroupLabel>Date Range</GroupLabel>
        {DATE_OPTIONS.map(o => (
          <RadioRow
            key={o.value}
            value={o.value}
            current={filters.dateRange}
            onChange={v => set('dateRange', v)}
            label={o.label}
          />
        ))}
      </div>

      <Divider />

      {/* ── Language ── */}
      <div role="radiogroup" aria-label="Filter by language">
        <GroupLabel>Language</GroupLabel>
        {LANGUAGE_OPTIONS.map(o => (
          <RadioRow
            key={o.value}
            value={o.value}
            current={filters.language}
            onChange={v => set('language', v)}
            label={o.label}
          />
        ))}
      </div>

      {/* Mobile apply button */}
      {onApply && (
        <button
          onClick={onApply}
          className="mt-6 w-full rounded-xl py-3 text-[13px] font-semibold"
          style={{ background: '#006A4E', color: '#FFFFFF' }}
        >
          Apply Filters
        </button>
      )}

    </div>
  )
}
