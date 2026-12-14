import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  HardHat, GraduationCap, Leaf, Wheat, Stethoscope, Landmark,
  FileText, Building2, Scale, ArrowRight,
} from 'lucide-react'

const ICON_MAP = {
  HardHat, GraduationCap, Leaf, Wheat, Stethoscope, Landmark,
  FileText, Building2, Scale,
}

export function MinistryCard({ ministry }) {
  const navigate = useNavigate()
  const [hovered, setHovered] = useState(false)

  const Icon           = ICON_MAP[ministry.icon] ?? Building2
  const displayCats    = (ministry.categories ?? []).slice(0, 3)
  const extraCatCount  = Math.max(0, (ministry.categories ?? []).length - 3)
  const docCount       = (ministry.documentCount ?? 0).toLocaleString()

  const handleExplore = (e) => {
    e.stopPropagation()
    navigate(`/ministries/${ministry.id}`)
  }

  return (
    <motion.div
      role="article"
      aria-label={ministry.name}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={()   => setHovered(false)}
      onClick={() => navigate(`/ministries/${ministry.id}`)}
      className="flex flex-col rounded-2xl cursor-pointer select-none"
      style={{
        background:  'rgba(255,255,255,0.04)',
        border:      `1px solid ${hovered ? 'rgba(0,106,78,0.38)' : 'rgba(255,255,255,0.07)'}`,
        boxShadow:   hovered
          ? '0 8px 24px rgba(0,0,0,0.28), 0 0 0 1px rgba(0,106,78,0.10)'
          : '0 2px 8px rgba(0,0,0,0.12)',
        transition:  'border 220ms ease, box-shadow 220ms ease',
        minHeight:   240,
      }}
    >
      {/* Icon + meta strip */}
      <div
        className="flex items-center gap-3 px-5 pt-5 pb-4"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
      >
        <div
          className="flex items-center justify-center rounded-xl shrink-0 overflow-hidden"
          style={{
            width:      44,
            height:     44,
            background: `${ministry.accentColor}18`,
            border:     `1.5px solid ${ministry.accentColor}2E`,
          }}
        >
          {ministry.image ? (
            <img src={ministry.image} alt="" className="w-full h-full object-cover" />
          ) : (
            <Icon className="w-5 h-5" style={{ color: ministry.accentColor }} aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-[9px] font-bold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.32)' }}>
            {ministry.acronym}
          </p>
          <p className="text-[10px] tabular-nums" style={{ color: 'rgba(255,255,255,0.30)' }}>
            {docCount} documents
          </p>
        </div>
      </div>

      {/* Names + description */}
      <div className="px-5 py-4 flex-1">
        <h3
          className="font-semibold leading-snug mb-0.5"
          style={{ color: '#F0F4F8', fontSize: '13.5px', lineHeight: 1.4 }}
        >
          {ministry.name}
        </h3>
        <p
          className="font-bengali mb-3"
          style={{ color: 'rgba(255,255,255,0.35)', fontSize: '12px' }}
        >
          {ministry.nameBn}
        </p>
        <p
          className="leading-relaxed"
          style={{ color: 'rgba(255,255,255,0.48)', fontSize: '12px', lineHeight: 1.65 }}
        >
          {ministry.shortDescription}
        </p>
      </div>

      {/* Category chips */}
      {displayCats.length > 0 && (
        <div className="px-5 pb-4 flex flex-wrap gap-1.5">
          {displayCats.map(cat => (
            <span
              key={cat.id}
              className="text-[9px] font-medium px-2 py-0.5 rounded-full"
              style={{
                background: 'rgba(0,106,78,0.13)',
                color:      'rgba(74,222,128,0.68)',
                border:     '1px solid rgba(0,106,78,0.22)',
              }}
            >
              {cat.labelEn}
            </span>
          ))}
          {extraCatCount > 0 && (
            <span
              className="text-[9px] font-medium px-2 py-0.5 rounded-full"
              style={{
                background: 'rgba(255,255,255,0.04)',
                color:      'rgba(255,255,255,0.30)',
                border:     '1px solid rgba(255,255,255,0.08)',
              }}
            >
              +{extraCatCount}
            </span>
          )}
        </div>
      )}

      {/* Explore button */}
      <div className="px-5 pb-5">
        <button
          className="w-full flex items-center justify-center gap-2 rounded-lg py-2.5 text-[12px] font-semibold"
          style={{
            background:  hovered ? '#006A4E' : 'rgba(0,106,78,0.11)',
            color:       hovered ? '#FFFFFF'  : 'rgba(0,210,150,0.70)',
            border:      `1px solid ${hovered ? '#006A4E' : 'rgba(0,106,78,0.22)'}`,
            transition:  'background 200ms ease, color 200ms ease, border 200ms ease',
          }}
          onClick={handleExplore}
          aria-label={`Explore ${ministry.name}`}
        >
          Explore Ministry
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </motion.div>
  )
}
