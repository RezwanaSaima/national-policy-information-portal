import { useState, useEffect } from 'react'
import { motion } from 'motion/react'
import { ChevronRight, ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ministries as staticMinistries } from '../data/ministries'
import { listMinistries } from '../../../services/ministryService'
import { cn } from '@/lib/utils'

/* ── Ministry building SVG illustrations ─────────────────────────────────── */

function BuildingFinance({ fg }) {
  return (
    <svg viewBox="0 0 120 80" fill="none" className="w-full h-full" aria-hidden="true">
      <rect x="10" y="55" width="100" height="20" fill={fg} opacity="0.2" />
      <polygon points="60,18 10,42 110,42" fill={fg} opacity="0.3" />
      <rect x="15" y="42" width="90" height="13" fill={fg} opacity="0.18" />
      {[20,33,46,59,72,85,98].map(x => (
        <rect key={x} x={x} y="42" width="5" height="13" fill={fg} opacity="0.42" rx="1" />
      ))}
      <rect x="8"  y="68" width="104" height="3" fill={fg} opacity="0.25" rx="1" />
      <rect x="5"  y="71" width="110" height="3" fill={fg} opacity="0.18" rx="1" />
      <rect x="45" y="48" width="10"  height="7" fill={fg} opacity="0.45" rx="1" />
      <rect x="65" y="48" width="10"  height="7" fill={fg} opacity="0.45" rx="1" />
      <ellipse cx="60" cy="18" rx="8" ry="5" fill={fg} opacity="0.35" />
    </svg>
  )
}

function BuildingEducation({ fg }) {
  return (
    <svg viewBox="0 0 120 80" fill="none" className="w-full h-full" aria-hidden="true">
      <rect x="12" y="35" width="96" height="38" fill={fg} opacity="0.18" />
      <rect x="52" y="10" width="16" height="63" fill={fg} opacity="0.28" />
      <path d="M52,10 Q60,2 68,10" fill={fg} opacity="0.38" />
      <circle cx="60" cy="20" r="6" fill={fg} opacity="0.12" />
      <circle cx="60" cy="20" r="5" stroke={fg} strokeWidth="1" opacity="0.45" />
      <line x1="60" y1="20" x2="60" y2="16" stroke={fg} strokeWidth="1" opacity="0.55" />
      <line x1="60" y1="20" x2="63" y2="20" stroke={fg} strokeWidth="1" opacity="0.55" />
      {[18,28].map(x => [40,50].map(y => (
        <rect key={`${x}${y}`} x={x} y={y} width="6" height="7" fill={fg} opacity="0.45" rx="0.5" />
      )))}
      {[78,88].map(x => [40,50].map(y => (
        <rect key={`r${x}${y}`} x={x} y={y} width="6" height="7" fill={fg} opacity="0.45" rx="0.5" />
      )))}
      {[30,38,46].map(y => (
        <rect key={y} x="56" y={y} width="8" height="6" fill={fg} opacity="0.48" rx="0.5" />
      ))}
    </svg>
  )
}

function BuildingHealth({ fg }) {
  return (
    <svg viewBox="0 0 120 80" fill="none" className="w-full h-full" aria-hidden="true">
      <rect x="15" y="28" width="90" height="45" fill={fg} opacity="0.18" />
      <rect x="38" y="18" width="44" height="55" fill={fg} opacity="0.22" />
      <rect x="54" y="23" width="12" height="4"  fill={fg} opacity="0.65" rx="1" />
      <rect x="57" y="20" width="6"  height="10" fill={fg} opacity="0.65" rx="1" />
      {[20,32,44,56,68,80].map(x => [35,46,57].map(y => (
        <rect key={`${x}${y}`} x={x} y={y} width="7" height="7" fill={fg} opacity="0.42" rx="0.5" />
      )))}
      <rect x="48" y="62" width="24" height="3" fill={fg} opacity="0.45" />
      <rect x="52" y="65" width="16" height="8" fill={fg} opacity="0.50" rx="1" />
    </svg>
  )
}

function BuildingAdmin({ fg }) {
  return (
    <svg viewBox="0 0 120 80" fill="none" className="w-full h-full" aria-hidden="true">
      <rect x="48" y="15" width="24" height="58" fill={fg} opacity="0.27" />
      <rect x="15" y="30" width="33" height="43" fill={fg} opacity="0.18" />
      <rect x="72" y="30" width="33" height="43" fill={fg} opacity="0.18" />
      <rect x="52" y="8"  width="16" height="7"  fill={fg} opacity="0.32" />
      <rect x="56" y="4"  width="8"  height="4"  fill={fg} opacity="0.38" />
      {[20,30].map(x => [35,44,53].map(y => (
        <rect key={`${x}${y}`} x={x} y={y} width="5" height="6" fill={fg} opacity="0.45" rx="0.5" />
      )))}
      {[20,30,40].map(y => (
        <rect key={y} x="57" y={y} width="6" height="7" fill={fg} opacity="0.50" rx="0.5" />
      ))}
      {[75,85].map(x => [35,44,53].map(y => (
        <rect key={`r${x}${y}`} x={x} y={y} width="5" height="6" fill={fg} opacity="0.45" rx="0.5" />
      )))}
      <rect x="53" y="60" width="14" height="13" fill={fg} opacity="0.55" rx="1" />
    </svg>
  )
}

function BuildingEnvironment({ fg }) {
  return (
    <svg viewBox="0 0 120 80" fill="none" className="w-full h-full" aria-hidden="true">
      {/* Main building */}
      <rect x="30" y="35" width="60" height="38" fill={fg} opacity="0.2" />
      <rect x="40" y="22" width="40" height="51" fill={fg} opacity="0.22" />
      {/* Roof gable */}
      <polygon points="60,8 30,35 90,35" fill={fg} opacity="0.28" />
      {/* Trees */}
      <ellipse cx="12" cy="42" rx="10" ry="14" fill={fg} opacity="0.22" />
      <rect x="11" y="56" width="2" height="17" fill={fg} opacity="0.28" />
      <ellipse cx="108" cy="42" rx="10" ry="14" fill={fg} opacity="0.22" />
      <rect x="107" y="56" width="2" height="17" fill={fg} opacity="0.28" />
      {/* Windows */}
      {[44,56,68].map(x => [40,52].map(y => (
        <rect key={`${x}${y}`} x={x} y={y} width="8" height="8" fill={fg} opacity="0.45" rx="0.5" />
      )))}
      {/* Sun/leaf at top */}
      <circle cx="60" cy="8" r="5" fill={fg} opacity="0.30" />
    </svg>
  )
}

const BUILDING_MAP = {
  finance:     BuildingFinance,
  education:   BuildingEducation,
  health:      BuildingHealth,
  admin:       BuildingAdmin,
  agriculture: BuildingEnvironment,
}

/* ── Colour themes per ministry ─────────────────────────────────────────── */
const THEME_MAP = {
  mle:    { gradFrom: '#1A1200', gradTo: '#0F0D00', fg: '#C8A84B', badgeBg: 'rgba(200,168,75,0.20)',  badgeBdr: 'rgba(200,168,75,0.35)' },
  moe:    { gradFrom: '#001A12', gradTo: '#000F0A', fg: '#00C878', badgeBg: 'rgba(0,106,78,0.20)',    badgeBdr: 'rgba(0,106,78,0.40)'   },
  moef:   { gradFrom: '#001A0A', gradTo: '#000E06', fg: '#22D37A', badgeBg: 'rgba(22,134,90,0.20)',   badgeBdr: 'rgba(22,134,90,0.38)'  },
  moa:    { gradFrom: '#1A0E00', gradTo: '#100900', fg: '#F5A623', badgeBg: 'rgba(201,138,0,0.20)',   badgeBdr: 'rgba(201,138,0,0.38)'  },
  mohfw:  { gradFrom: '#001018', gradTo: '#000A10', fg: '#60A8FF', badgeBg: 'rgba(0,102,204,0.20)',   badgeBdr: 'rgba(0,102,204,0.38)'  },
  mof:    { gradFrom: '#001428', gradTo: '#000A18', fg: '#5DA4E8', badgeBg: 'rgba(93,164,232,0.18)',  badgeBdr: 'rgba(93,164,232,0.32)' },
  moict:  { gradFrom: '#0A001A', gradTo: '#060010', fg: '#A78BFA', badgeBg: 'rgba(139,92,246,0.20)',  badgeBdr: 'rgba(139,92,246,0.35)' },
  mopa:   { gradFrom: '#001820', gradTo: '#000E14', fg: '#34D399', badgeBg: 'rgba(16,185,129,0.20)',  badgeBdr: 'rgba(16,185,129,0.35)' },
  molaw:  { gradFrom: '#1A0A00', gradTo: '#100600', fg: '#FB923C', badgeBg: 'rgba(249,115,22,0.20)',  badgeBdr: 'rgba(249,115,22,0.35)' },
  modmr:  { gradFrom: '#1A0000', gradTo: '#100000', fg: '#F87171', badgeBg: 'rgba(239,68,68,0.20)',   badgeBdr: 'rgba(239,68,68,0.35)'  },
}

/* ── Ministry card ────────────────────────────────────────────────────────── */

function MinistryCard({ ministry, index }) {
  const { t, i18n } = useTranslation()
  const isBn        = i18n.language === 'bn'
  const theme       = THEME_MAP[ministry.id] ?? THEME_MAP.mle ?? Object.values(THEME_MAP)[0]
  const Building    = BUILDING_MAP[ministry.buildingType] ?? BuildingAdmin

  return (
    <motion.a
      href={ministry.website}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -3, transition: { duration: 0.15 } }}
      className="group relative w-full text-left rounded-xl overflow-hidden border transition-colors duration-200 block"
      style={{
        background:  `linear-gradient(160deg, ${theme.gradFrom} 0%, ${theme.gradTo} 100%)`,
        borderColor: 'rgba(255,255,255,0.07)',
      }}
      aria-label={`${ministry.name} — ${ministry.documentCount.toLocaleString()} documents — opens official website`}
    >
      {/* Subtle hover border glow */}
      <div
        className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200"
        style={{ boxShadow: `inset 0 0 0 1px ${theme.fg}30` }}
        aria-hidden="true"
      />

      {/* ── Building illustration header ─────────────────────── */}
      <div
        className="relative overflow-hidden"
        style={{ height: '100px' }}
        aria-hidden="true"
      >
        {/* Sky gradient */}
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(to bottom, ${theme.fg}08 0%, transparent 100%)` }}
        />
        {/* Star dots */}
        {[14, 28, 45, 62, 78, 92].map((x, i) => (
          <div
            key={i}
            className="absolute w-px h-px rounded-full bg-white"
            style={{ left: `${x}%`, top: `${8 + (i % 3) * 14}%`, opacity: 0.15 }}
          />
        ))}

        {/* Building — real photo where available, SVG illustration otherwise */}
        <div className="absolute inset-0 flex items-end justify-center pb-0">
          {ministry.image ? (
            <img
              src={ministry.image}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full">
              <Building fg={theme.fg} />
            </div>
          )}
        </div>

        {/* Ground line */}
        <div
          className="absolute bottom-0 inset-x-0 h-px"
          style={{ background: `${theme.fg}18` }}
        />

        {/* Acronym badge */}
        <div
          className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded text-[9px] font-bold text-white/90 tracking-wider"
          style={{ background: theme.badgeBg, border: `1px solid ${theme.badgeBdr}` }}
        >
          {ministry.acronym}
        </div>

        {/* Arrow icon — appears on hover */}
        <div
          className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150"
        >
          <ArrowUpRight className="w-3.5 h-3.5" style={{ color: theme.fg }} />
        </div>
      </div>

      {/* ── Ministry info ────────────────────────────────────── */}
      <div className="p-3.5">
        {/* Ministry name */}
        <p
          className={cn(
            'font-semibold text-white leading-tight mb-0.5 line-clamp-2',
            isBn ? 'font-bengali' : '',
          )}
          style={{ fontSize: isBn ? '13px' : '13px' }}
        >
          {isBn ? ministry.nameBn : ministry.name}
        </p>

        {/* Bilingual second line */}
        <p
          className={cn('text-white/35 mb-2 line-clamp-1', isBn ? '' : 'font-bengali')}
          style={{ fontSize: '11px' }}
        >
          {isBn ? ministry.name : ministry.nameBn}
        </p>

        {/* Short description */}
        <p
          className={cn(
            'text-white/45 line-clamp-2 leading-relaxed mb-3',
            isBn ? 'font-bengali' : '',
          )}
          style={{ fontSize: isBn ? '11px' : '11px', lineHeight: isBn ? 1.75 : 1.55 }}
        >
          {isBn ? ministry.shortDescriptionBn : ministry.shortDescription}
        </p>

        {/* Footer: doc count */}
        <div className="flex items-center justify-between">
          <span
            className="font-medium"
            style={{ fontSize: '11px', color: theme.fg }}
          >
            {ministry.documentCount.toLocaleString()} {t('ministry.docs')}
          </span>

          {/* Hover chevron */}
          <ChevronRight
            className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-all duration-150 -translate-x-1 group-hover:translate-x-0"
            style={{ color: theme.fg }}
            aria-hidden="true"
          />
        </div>
      </div>
    </motion.a>
  )
}

/* ── Section ─────────────────────────────────────────────────────────────── */

export function MinistriesSection() {
  const { t } = useTranslation()
  const [ministries, setMinistries] = useState(staticMinistries)

  useEffect(() => {
    listMinistries()
      .then(data => {
        const list = Array.isArray(data) ? data : (data?.ministries ?? data?.data ?? null)
        if (list && list.length > 0) {
          // Merge live documentCount into static ministry metadata (preserves
          // translations, buildingType, website, etc. from the static file).
          const liveById = Object.fromEntries(list.map(m => [m.id, m]))
          setMinistries(staticMinistries.map(m => ({
            ...m,
            documentCount: liveById[m.id]?.documentCount ?? m.documentCount,
          })))
        }
      })
      .catch(() => {})
  }, [])

  return (
    <section aria-labelledby="ministries-heading">
      {/* Section header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="section-label mb-1">
            {t('nav.ministries', 'Ministries')}
          </p>
          <h2
            id="ministries-heading"
            className="text-h4 font-semibold text-white"
          >
            {t('ministry.explore')}
          </h2>
        </div>
        <button
          type="button"
          className="flex items-center gap-1 text-[12px] text-bd-green hover:text-bd-green/80 font-medium transition-colors"
        >
          {t('ministry.viewAll')}
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Responsive grid: 1 → 2 → 3 columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {ministries.map((ministry, i) => (
          <MinistryCard
            key={ministry.id}
            ministry={ministry}
            index={i}
          />
        ))}
      </div>
    </section>
  )
}
