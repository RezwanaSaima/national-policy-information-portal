import { useTranslation } from 'react-i18next'
import { MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  LANDMARKS,
  HERO_CONFIG,
  LANDMARK_ROTATION_INTERVAL,
  CATEGORY_META,
} from '@/data/landmarks'
import { useLandmarkRotation } from '@/hooks/useLandmarkRotation'
import { LandmarkImage }       from './LandmarkImage'

/**
 * Full-width hero landmark display with automatic rotation.
 *
 * Sizing (responsive):
 *   mobile  220-260px   — set via `heightMobile` prop
 *   tablet  300-320px   — set via `heightTablet` prop
 *   desktop 360-420px   — set via `heightDesktop` prop
 *
 * All configuration lives in landmarks.js — nothing here is hardcoded.
 */
export function HeroLandmark({
  heightDesktop = HERO_CONFIG.height.desktop,
  heightTablet  = HERO_CONFIG.height.tablet,
  heightMobile  = HERO_CONFIG.height.mobile,
  interval      = LANDMARK_ROTATION_INTERVAL,
  className,
}) {
  const { i18n } = useTranslation()
  const isBn = i18n.language === 'bn'

  const {
    currentLandmark,
    currentIndex,
    isTransitioning,
    isPaused,
    goTo,
    count,
    pause,
    resume,
  } = useLandmarkRotation(LANDMARKS, {
    interval,
    startIndex: 0,
    autoPlay: true,
  })

  if (!currentLandmark) return null

  const catMeta   = CATEGORY_META[currentLandmark.category] ?? {}
  const name      = isBn ? currentLandmark.nameBn    : currentLandmark.name
  const location  = isBn ? currentLandmark.locationBn : currentLandmark.location
  const catLabel  = isBn ? catMeta.labelBn            : catMeta.label

  return (
    <div
      className={cn('relative w-full overflow-hidden select-none', className)}
      style={{
        height: `${heightMobile}px`,
      }}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={pause}
      onBlur={resume}
      aria-label={currentLandmark.alt}
      aria-roledescription="carousel"
    >
      {/* ── Responsive height overrides via inline style + data attrs ── */}
      <style>{`
        @media (min-width: 768px)  { [data-hero-landmark] { height: ${heightTablet}px !important; } }
        @media (min-width: 1024px) { [data-hero-landmark] { height: ${heightDesktop}px !important; } }
      `}</style>
      <div
        data-hero-landmark
        style={{ height: `${heightMobile}px` }}
        className="relative w-full overflow-hidden"
      >
        {/* ── Landmark photograph ───────────────────────────────────── */}
        <LandmarkImage
          landmark={currentLandmark}
          isTransitioning={isTransitioning}
        />

        {/* ── Left/text-side overlay — ensures readability ──────────── */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{ background: HERO_CONFIG.overlay }}
        />

        {/* ── Bottom vignette — blends into page background ─────────── */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
          style={{ background: HERO_CONFIG.bottomVignette }}
        />

        {/* ── Landmark info panel (bottom-left) ─────────────────────── */}
        <div
          className="absolute bottom-0 left-0 p-4 sm:p-5 max-w-sm"
          style={{
            opacity:    isTransitioning ? 0 : 1,
            transition: `opacity 500ms ease`,
          }}
        >
          {catLabel && (
            <div
              className="inline-flex items-center gap-1.5 mb-2 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-widest"
              style={{
                background: `${currentLandmark.accentColor}22`,
                border:     `1px solid ${currentLandmark.accentColor}44`,
                color:      currentLandmark.accentColor,
              }}
            >
              {catLabel}
            </div>
          )}

          <h2 className="text-white font-bold leading-tight mb-1 drop-shadow-lg"
            style={{ fontSize: 'clamp(15px, 2vw, 20px)' }}
          >
            {name}
          </h2>

          <div className="flex items-center gap-1 text-white/60"
            style={{ fontSize: '12px' }}
          >
            <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>{location}</span>
          </div>
        </div>

        {/* ── Pause indicator (subtle) ──────────────────────────────── */}
        {isPaused && (
          <div
            aria-hidden="true"
            className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-white/30"
          />
        )}

        {/* ── Navigation dots ───────────────────────────────────────── */}
        <nav
          className="absolute bottom-3 right-4 flex items-center gap-1.5"
          aria-label="Landmark navigation"
        >
          {LANDMARKS.map((lm, i) => (
            <button
              key={lm.id}
              onClick={() => goTo(i)}
              aria-label={`View ${lm.name}`}
              aria-current={i === currentIndex ? 'true' : 'false'}
              className="rounded-full transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              style={{
                width:      i === currentIndex ? '18px' : '6px',
                height:     '6px',
                background: i === currentIndex
                  ? currentLandmark.accentColor ?? '#006A4E'
                  : 'rgba(255,255,255,0.30)',
                border:     'none',
                cursor:     'pointer',
                padding:    0,
                flexShrink: 0,
              }}
            />
          ))}
        </nav>
      </div>
    </div>
  )
}
