import { useState } from 'react'
import { motion } from 'motion/react'
import { ArrowLeft, ExternalLink, MapPin } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { GlassCard } from '@/components/common/GlassCard'
import { DIVISIONS, MAP_WIDTH, MAP_HEIGHT } from '../data/bangladeshGeo'

const FULL_VIEW = `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`
const FILLS = ['#0f5c45', '#13694f', '#0c4f3c', '#16735a']

function zoomView([x, y, w, h]) {
  const pad = Math.max(w, h) * 0.08
  return `${x - pad} ${y - pad} ${w + pad * 2} ${h + pad * 2}`
}

/** Makes an SVG element behave like a button for mouse and keyboard. */
function pressable(label, onPress) {
  return {
    role: 'button',
    tabIndex: 0,
    'aria-label': label,
    onClick: onPress,
    onKeyDown: (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPress() }
    },
  }
}

export function BangladeshMap() {
  const { t, i18n } = useTranslation()
  const isBn = i18n.language === 'bn'
  const pick = (item, key = 'name') => (isBn ? item[`${key}Bn`] : item[key])
  const num = (n) => n.toLocaleString(isBn ? 'bn-BD' : 'en-US')

  const [divisionId, setDivisionId] = useState(null)
  const [district, setDistrict] = useState(null)
  const selected = DIVISIONS.find((d) => d.id === divisionId)

  const select = (id) => { setDivisionId(id); setDistrict(null) }

  // Keep text and markers the same on-screen size at every zoom level
  const viewWidth = selected ? Math.max(selected.box[2], selected.box[3]) * 1.16 : MAP_WIDTH
  const unit = viewWidth / MAP_WIDTH

  const mapUrl = selected
    ? `https://www.openstreetmap.org/#map=9/${selected.lat}/${selected.lon}`
    : 'https://www.openstreetmap.org/#map=7/23.8/90.3'

  return (
    <GlassCard className="p-4 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className="h-4 w-4 text-bd-green shrink-0" />
          <h2 className="text-sm font-semibold text-white">{t('map.title')}</h2>
        </div>
        <a
          href={mapUrl}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-md bg-bd-green/10 border border-bd-green/20 text-[11px] text-bd-green hover:bg-bd-green/20 transition-colors font-medium"
        >
          <ExternalLink className="h-3 w-3" />
          {t('map.openMap')}
        </a>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        {/* Map */}
        <div className="relative flex-1 min-w-0">
          {selected && (
            <button
              type="button"
              onClick={() => select(null)}
              className="absolute top-0 left-0 z-10 flex items-center gap-1 px-2 py-1 rounded-md bg-navy-950/80 border border-white/10 text-[11px] text-gray-200 hover:text-white"
            >
              <ArrowLeft className="h-3 w-3" />
              {isBn ? 'সমগ্র বাংলাদেশ' : 'All Bangladesh'}
            </button>
          )}
          <motion.svg
            className="w-full h-[420px]"
            initial={false}
            animate={{ viewBox: selected ? zoomView(selected.box) : FULL_VIEW }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
            aria-label={isBn ? 'বাংলাদেশের মানচিত্র' : 'Map of Bangladesh'}
          >
            {DIVISIONS.map((division, i) => {
              const active = division.id === divisionId
              const outline = division.districts.map((d) => d.d).join('')
              return (
                <g
                  key={division.id}
                  className="cursor-pointer outline-none transition-[filter,opacity] hover:brightness-125 focus-visible:brightness-150"
                  opacity={selected && !active ? 0.25 : 1}
                  {...pressable(pick(division), () => { if (!active) select(division.id) })}
                >
                  {/* Wide stroke underneath leaves only the division's outer border showing */}
                  <path d={outline} fill="none" stroke="#9fe3c4" strokeWidth={2 * unit} strokeLinejoin="round" />
                  {division.districts.map((d) => (
                    <path
                      key={d.name}
                      d={d.d}
                      fill={active && district === d.name ? '#22a277' : FILLS[i % FILLS.length]}
                      stroke={active ? '#9fe3c4' : FILLS[i % FILLS.length]}
                      strokeWidth={0.6 * unit}
                      strokeOpacity={active ? 0.55 : 1}
                      onClick={active ? () => setDistrict(d.name) : undefined}
                    />
                  ))}
                </g>
              )
            })}

            {/* Labels and capital markers */}
            <g pointerEvents="none" textAnchor="middle" fill="#fff" stroke="#06101d" paintOrder="stroke" strokeWidth={2.5 * unit}>
              {(selected ? selected.districts : []).map((d) => (
                <text key={d.name} x={d.x} y={d.y - 3 * unit} fontSize={9 * unit}>{pick(d)}</text>
              ))}
              {(selected ? [selected] : DIVISIONS).map((division) => (
                <g key={division.id}>
                  <circle
                    cx={division.cx}
                    cy={division.cy}
                    r={(division.id === 'dhaka' ? 5 : 3.5) * unit}
                    fill={division.id === 'dhaka' ? '#F42A41' : '#ffd45e'}
                    strokeWidth={1.5 * unit}
                  />
                  {!selected && (
                    <text x={division.cx} y={division.cy + 16 * unit} fontSize={12 * unit} fontWeight="600">
                      {pick(division)}
                    </text>
                  )}
                </g>
              ))}
            </g>
          </motion.svg>
        </div>

        {/* Details panel */}
        <div className="sm:w-[180px] shrink-0 flex flex-col" aria-live="polite">
          {selected ? (
            <>
              <p className="text-[10px] uppercase tracking-wider text-gray-500">{t('map.division')}</p>
              <p className="text-base font-bold text-white">{pick(selected)}</p>
              <p className="mt-2 text-[10px] uppercase tracking-wider text-gray-500">{t('map.capital')}</p>
              <p className="text-sm font-semibold text-[#ffd45e]">{pick(selected, 'capital')}</p>
              <p className="mt-3 mb-1 text-[10px] uppercase tracking-wider text-gray-500">
                {isBn ? 'জেলা' : 'Districts'} ({num(selected.districts.length)})
              </p>
              <ul className="grid grid-cols-2 sm:grid-cols-1 overflow-y-auto sm:max-h-[260px] scrollbar-thin">
                {selected.districts.map((d) => (
                  <li key={d.name}>
                    <button
                      type="button"
                      onClick={() => setDistrict(d.name)}
                      aria-pressed={district === d.name}
                      className={`w-full text-left px-2 py-0.5 rounded text-[12px] ${district === d.name ? 'bg-bd-green text-white' : 'text-gray-300 hover:bg-white/5'}`}
                    >
                      {pick(d)}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <p className="text-[10px] uppercase tracking-wider text-gray-500">
                {isBn ? 'জাতীয় রাজধানী' : 'National capital'}
              </p>
              <p className="text-sm font-semibold text-bd-red mb-2">{pick(DIVISIONS[0], 'capital')}</p>
              <ul className="grid grid-cols-2 sm:grid-cols-1">
                {DIVISIONS.map((division) => (
                  <li key={division.id}>
                    <button
                      type="button"
                      onClick={() => select(division.id)}
                      className="w-full flex justify-between gap-2 px-2 py-1 rounded text-[12px] text-gray-300 hover:bg-white/5 hover:text-white"
                    >
                      <span className="truncate">{pick(division)}</span>
                      <span className="text-gray-500">{num(division.districts.length)}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[11px] text-gray-500">
                {isBn ? 'বিস্তারিত দেখতে কোনো বিভাগে ক্লিক করুন' : 'Click a division to see its capital and districts'}
              </p>
            </>
          )}
        </div>
      </div>
      <p className="mt-2 text-[9px] text-gray-600">
        Boundaries: Bangladesh Bureau of Statistics / OCHA ROAP via geoBoundaries (CC BY 3.0 IGO)
      </p>
    </GlassCard>
  )
}
