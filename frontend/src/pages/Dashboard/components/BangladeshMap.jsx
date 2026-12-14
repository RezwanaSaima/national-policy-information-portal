import { motion } from 'motion/react'
import { ChevronRight, MapPin, ExternalLink } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { GlassCard } from '@/components/common/GlassCard'

// Division capitals with approximate SVG coordinates
// viewBox="0 0 220 265", normalized from Bangladesh geographic bounds
const DIVISIONS = [
  { name: 'Dhaka',       nameBn: 'ঢাকা',       cx: 112, cy: 120, services: 3456, capital: true },
  { name: 'Chittagong',  nameBn: 'চট্টগ্রাম',  cx: 165, cy: 175, services: 2341 },
  { name: 'Sylhet',      nameBn: 'সিলেট',       cx: 170, cy: 72,  services: 876 },
  { name: 'Rajshahi',    nameBn: 'রাজশাহী',     cx: 43,  cy: 93,  services: 1234 },
  { name: 'Khulna',      nameBn: 'খুলনা',       cx: 79,  cy: 156, services: 987 },
  { name: 'Barisal',     nameBn: 'বরিশাল',      cx: 110, cy: 160, services: 765 },
  { name: 'Mymensingh',  nameBn: 'ময়মনসিংহ',   cx: 112, cy: 80,  services: 543 },
  { name: 'Rangpur',     nameBn: 'রংপুর',       cx: 68,  cy: 39,  services: 654 },
]

// Simplified but recognizable Bangladesh border path
// viewBox 0 0 220 265 — clockwise from northwest
const BD_PATH = `
  M 32 14
  L 50 5  L 78 8  L 96 3  L 120 9  L 145 7  L 163 14
  L 181 34 L 193 59 L 197 84 L 193 110 L 189 138
  L 197 162 L 191 188 L 177 215 L 163 233
  L 149 248 L 129 254 L 109 253 L 91 247
  L 71 239 L 51 222 L 37 203 L 29 178
  L 23 152 L 26 128 L 21 105 L 25 82
  L 29 62 L 33 44 Z
`

// Bay of Bengal shading
const BAY_PATH = `
  M 71 239 L 91 247 L 109 253 L 129 254 L 149 248 L 163 233 L 177 215
  L 185 232 L 168 252 L 148 264 L 128 265 L 108 263 L 88 257 L 68 248 Z
`

export function BangladeshMap() {
  const { t } = useTranslation()
  const totalServices = DIVISIONS.reduce((s, d) => s + d.services, 0)

  return (
    <GlassCard className="p-4 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-bd-green" />
          <h2 className="text-sm font-semibold text-white">{t('map.title')}</h2>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-bd-green/10 border border-bd-green/20 text-[11px] text-bd-green hover:bg-bd-green/20 transition-colors font-medium">
            <ExternalLink className="h-3 w-3" />
            {t('map.openMap')}
          </button>
        </div>
      </div>

      <div className="flex flex-1 gap-4 min-h-0">
        {/* SVG Map */}
        <div className="flex-1 flex items-center justify-center">
          <svg
            viewBox="0 0 220 265"
            className="w-full max-h-[260px]"
            aria-label="Bangladesh divisions map"
          >
            <defs>
              <radialGradient id="bdFill" cx="50%" cy="45%" r="60%">
                <stop offset="0%"   stopColor="#006A4E" stopOpacity="0.20" />
                <stop offset="100%" stopColor="#006A4E" stopOpacity="0.04" />
              </radialGradient>
              <radialGradient id="dotGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%"   stopColor="#006A4E" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#006A4E" stopOpacity="0" />
              </radialGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Bay of Bengal */}
            <path d={BAY_PATH} fill="#0D1F3C" opacity="0.6" />

            {/* Bangladesh border */}
            <path
              d={BD_PATH}
              fill="url(#bdFill)"
              stroke="#006A4E"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />

            {/* Grid lines (very subtle) */}
            {[60, 100, 140, 180].map((y) => (
              <line key={y} x1="20" y1={y} x2="200" y2={y}
                stroke="#006A4E" strokeWidth="0.3" opacity="0.15" strokeDasharray="2 4" />
            ))}
            {[60, 100, 140, 180].map((x) => (
              <line key={x} x1={x} y1="5" x2={x} y2="255"
                stroke="#006A4E" strokeWidth="0.3" opacity="0.15" strokeDasharray="2 4" />
            ))}

            {/* Division markers */}
            {DIVISIONS.map((div, i) => (
              <g key={div.name}>
                {/* Outer glow ring */}
                <circle
                  cx={div.cx} cy={div.cy}
                  r={div.capital ? 14 : 9}
                  fill="url(#dotGlow)"
                />
                {/* Dot */}
                <motion.circle
                  cx={div.cx} cy={div.cy}
                  r={div.capital ? 5 : 3}
                  fill={div.capital ? '#F42A41' : '#006A4E'}
                  filter="url(#glow)"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1 + i * 0.08, duration: 0.4, type: 'spring' }}
                />
                {/* Pulse ring for capital */}
                {div.capital && (
                  <motion.circle
                    cx={div.cx} cy={div.cy} r="8"
                    fill="none" stroke="#F42A41" strokeWidth="1"
                    initial={{ opacity: 0.8, scale: 1 }}
                    animate={{ opacity: 0, scale: 2.2 }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                  />
                )}
              </g>
            ))}
          </svg>
        </div>

        {/* Division legend */}
        <div className="w-[130px] shrink-0 flex flex-col justify-center space-y-1.5">
          {DIVISIONS.map((div) => (
            <button
              key={div.name}
              className="flex items-center gap-2 px-2 py-1 rounded hover:bg-white/5 transition-colors text-left group"
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: div.capital ? '#F42A41' : '#006A4E' }}
              />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bengali text-gray-300 truncate group-hover:text-white transition-colors">
                  {div.nameBn}
                </p>
              </div>
              <span className="text-[9px] text-gray-600 shrink-0">
                {(div.services / 1000).toFixed(1)}k
              </span>
            </button>
          ))}

          <div className="mt-2 pt-2 border-t border-white/10">
            <p className="text-[10px] text-gray-500">{t('map.totalServices')}</p>
            <p className="text-sm font-bold text-white">{totalServices.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3 pt-2 border-t border-white/[0.06] shrink-0">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-bd-red" />
          <span className="text-[10px] text-gray-500">{t('map.capital')}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-bd-green" />
          <span className="text-[10px] text-gray-500">{t('map.division')}</span>
        </div>
      </div>
    </GlassCard>
  )
}
