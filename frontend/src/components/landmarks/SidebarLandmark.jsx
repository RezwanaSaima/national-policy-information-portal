import { useTranslation } from 'react-i18next'
import { MapPin, Landmark } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  LANDMARKS,
  SIDEBAR_LANDMARK_CONFIG,
  CATEGORY_META,
} from '@/data/landmarks'
import { useLandmarkRotation } from '@/hooks/useLandmarkRotation'
import { LandmarkImage }       from './LandmarkImage'

/**
 * Compact landmark card for the left sidebar.
 *
 * Uses an independent rotation cycle (different startIndex and interval)
 * so it never shows the same landmark as the hero simultaneously.
 *
 * Height: 150px desktop / 120px mobile (configurable via props).
 */
export function SidebarLandmark({
  heightDesktop = SIDEBAR_LANDMARK_CONFIG.height.desktop,
  heightMobile  = SIDEBAR_LANDMARK_CONFIG.height.mobile,
  interval      = SIDEBAR_LANDMARK_CONFIG.interval,
  startIndex    = SIDEBAR_LANDMARK_CONFIG.startIndex,
  className,
}) {
  const { i18n } = useTranslation()
  const isBn = i18n.language === 'bn'

  const {
    currentLandmark,
    isTransitioning,
    pause,
    resume,
  } = useLandmarkRotation(LANDMARKS, {
    interval,
    startIndex,
    autoPlay: true,
  })

  if (!currentLandmark) return null

  const catMeta      = CATEGORY_META[currentLandmark.category] ?? {}
  const name         = isBn ? currentLandmark.nameBn        : currentLandmark.name
  const location     = isBn ? currentLandmark.locationBn    : currentLandmark.location
  const heritageLabel = isBn
    ? currentLandmark.heritageLabelBn
    : currentLandmark.heritageLabel

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border border-white/[0.07] mx-2 mb-2',
        className,
      )}
      style={{ height: `${heightDesktop}px` }}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={pause}
      onBlur={resume}
      aria-label={currentLandmark.alt}
      role="img"
    >
      {/* ── Photograph ─────────────────────────────────────────────── */}
      <LandmarkImage
        landmark={currentLandmark}
        isTransitioning={isTransitioning}
      />

      {/* ── Gradient overlay — bottom-weighted for text ────────────── */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(to top, rgba(6,13,26,0.95) 0%, rgba(6,13,26,0.50) 55%, rgba(6,13,26,0.05) 100%)',
        }}
      />

      {/* ── Top-left heritage label ────────────────────────────────── */}
      <div
        aria-hidden="true"
        className="absolute top-2 left-2"
        style={{
          opacity:    isTransitioning ? 0 : 1,
          transition: 'opacity 500ms ease',
        }}
      >
        <div
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase tracking-wider"
          style={{
            background: `${currentLandmark.accentColor}26`,
            border:     `1px solid ${currentLandmark.accentColor}40`,
            color:      currentLandmark.accentColor,
          }}
        >
          <Landmark className="w-2.5 h-2.5" aria-hidden="true" />
          {heritageLabel ?? catMeta.label}
        </div>
      </div>

      {/* ── Bottom info panel ─────────────────────────────────────── */}
      <div
        className="absolute bottom-0 left-0 right-0 px-2.5 pb-2 pt-4"
        style={{
          opacity:    isTransitioning ? 0 : 1,
          transition: 'opacity 500ms ease',
        }}
      >
        <p
          className="text-white font-semibold leading-tight truncate"
          style={{ fontSize: '12px' }}
        >
          {name}
        </p>
        <div className="flex items-center gap-1 mt-0.5 text-white/50"
          style={{ fontSize: '10px' }}
        >
          <MapPin className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{location}</span>
        </div>
      </div>
    </div>
  )
}
