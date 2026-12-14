import { useState } from 'react'
import { Check, MapPin } from 'lucide-react'
import { LANDMARKS, CATEGORY_META } from '@/landmarks/landmarks'

/* ── Individual selectable card ─────────────────────────────────────────── */

function SelectorCard({ landmark, isSelected, onClick }) {
  const [imgError,   setImgError]   = useState(false)
  const catMeta = CATEGORY_META[landmark.category] ?? {}

  return (
    <button
      type="button"
      onClick={onClick}
      className="relative overflow-hidden rounded-xl text-left group transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
      style={{
        height:     120,
        border:     `2px solid ${isSelected
          ? (landmark.accentColor ?? '#006A4E')
          : 'rgba(255,255,255,0.09)'}`,
        boxShadow:  isSelected
          ? `0 0 0 3px ${(landmark.accentColor ?? '#006A4E')}28, 0 4px 12px rgba(0,0,0,0.30)`
          : '0 2px 6px rgba(0,0,0,0.20)',
        transition: 'border-color 200ms ease, box-shadow 200ms ease',
      }}
      aria-pressed={isSelected}
      aria-label={`Select ${landmark.name}`}
    >
      {/* Photograph */}
      {!imgError ? (
        <img
          src={landmark.image}
          alt=""
          aria-hidden="true"
          onError={() => setImgError(true)}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          style={{ objectPosition: landmark.cropPosition ?? 'center' }}
          loading="lazy"
          decoding="async"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(135deg, #060D1A 0%, #0B1628 100%)' }}
          aria-hidden="true"
        />
      )}

      {/* Bottom gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'linear-gradient(to top, rgba(6,13,26,0.92) 0%, rgba(6,13,26,0.40) 55%, transparent 100%)' }}
        aria-hidden="true"
      />

      {/* Selected checkmark */}
      {isSelected && (
        <div
          className="absolute top-2 right-2 flex items-center justify-center rounded-full"
          style={{
            width:      22,
            height:     22,
            background: landmark.accentColor ?? '#006A4E',
            boxShadow:  '0 2px 6px rgba(0,0,0,0.35)',
          }}
          aria-hidden="true"
        >
          <Check className="w-3.5 h-3.5 text-white" aria-hidden="true" />
        </div>
      )}

      {/* Category badge */}
      <div className="absolute top-2 left-2" aria-hidden="true">
        <span
          className="text-[8px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded"
          style={{
            background: `${landmark.accentColor ?? '#006A4E'}26`,
            border:     `1px solid ${landmark.accentColor ?? '#006A4E'}44`,
            color:      landmark.accentColor ?? '#006A4E',
          }}
        >
          {catMeta.label ?? landmark.category}
        </span>
      </div>

      {/* Name + location */}
      <div className="absolute bottom-0 left-0 right-0 px-3 pb-2.5">
        <p
          className="text-white font-semibold leading-tight"
          style={{ fontSize: '12px', lineHeight: 1.35 }}
        >
          {landmark.name}
        </p>
        <div
          className="flex items-center gap-1 mt-0.5 text-white/50"
          style={{ fontSize: '10px' }}
          aria-hidden="true"
        >
          <MapPin className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{landmark.location}</span>
        </div>
      </div>
    </button>
  )
}

/* ── LandmarkSelector ────────────────────────────────────────────────────── */

/**
 * Controlled grid selector for landmarks.
 * Designed for admin and configuration pages.
 *
 * Usage:
 *   <LandmarkSelector
 *     value={selectedId}
 *     onChange={setSelectedId}
 *   />
 *
 * Props:
 *   value      {string|null}  – currently selected landmark id
 *   onChange   {function}     – called with (id: string | null)
 *   landmarks  {array}        – subset of landmarks to display (default: all)
 *   columns    {1|2|3|4}      – grid column count (default: 3)
 */
export function LandmarkSelector({
  value,
  onChange,
  landmarks: list = LANDMARKS,
  columns = 3,
}) {
  const colClass = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' }[columns] ?? 'grid-cols-3'
  const selectedLandmark = value ? list.find(l => l.id === value) : null

  return (
    <div>
      <div
        className={`grid ${colClass} gap-3`}
        role="radiogroup"
        aria-label="Select a landmark"
      >
        {list.map(lm => (
          <SelectorCard
            key={lm.id}
            landmark={lm}
            isSelected={lm.id === value}
            onClick={() => onChange(lm.id === value ? null : lm.id)}
          />
        ))}
      </div>

      {/* Selection summary */}
      {selectedLandmark && (
        <div
          className="flex items-center justify-between mt-3 px-1"
          style={{ fontSize: '12px', color: 'rgba(255,255,255,0.42)' }}
        >
          <span>
            <span style={{ color: selectedLandmark.accentColor ?? '#4ADE80' }}>
              {selectedLandmark.name}
            </span>
            {' '}selected
          </span>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="hover:opacity-70 transition-opacity"
            style={{ color: '#F87171' }}
            aria-label="Clear landmark selection"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  )
}
