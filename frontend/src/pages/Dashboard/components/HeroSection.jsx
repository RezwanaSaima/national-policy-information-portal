import { useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Search, Loader2, MapPin } from 'lucide-react'
import { LANDMARKS, LANDMARK_ROTATION_INTERVAL } from '@/data/landmarks'
import { useLandmarkRotation } from '@/hooks/useLandmarkRotation'
import { LandmarkImage }       from '@/components/landmarks'
import { MicButton }           from '@/components/common/MicButton'
import { useVoiceRecorder }    from '@/hooks/useVoiceRecorder'
import { cn }                  from '@/lib/utils'

const POPULAR_CHIPS = [
  { key: 'labour',    i18nKey: 'search.filters.labour'    },
  { key: 'education', i18nKey: 'search.filters.education' },
  { key: 'health',    i18nKey: 'search.filters.health'    },
  { key: 'acts',      i18nKey: 'search.filters.acts'      },
  { key: 'budget',    i18nKey: 'search.filters.budget'    },
  { key: 'circulars', i18nKey: 'search.filters.circulars' },
]

/**
 * Hero section — landmark photo background with portal title and search.
 *
 * Visual priority (highest to lowest):
 *   1. Search input (focal point)
 *   2. Portal title and description
 *   3. Popular search chips
 *   4. Landmark photo (supporting identity, not dominant)
 *
 * Heights: mobile 300px · tablet 380px · desktop 440px
 */
export function HeroSection({ onSearch, isLoading = false }) {
  const { t, i18n } = useTranslation()
  const isBn = i18n.language === 'bn'
  const [query, setQuery] = useState('')

  const {
    currentLandmark,
    currentIndex,
    isTransitioning,
    goTo,
    pause,
    resume,
  } = useLandmarkRotation(LANDMARKS, {
    interval: LANDMARK_ROTATION_INTERVAL,
    autoPlay: true,
  })

  const handleTranscript = useCallback((text) => setQuery(text), [])
  const { recState, start, stop } = useVoiceRecorder({ onTranscript: handleTranscript })

  const submit = () => {
    if (query.trim() && !isLoading) onSearch?.(query.trim())
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') submit()
  }

  const quickSearch = (label) => {
    setQuery(label)
    if (!isLoading) onSearch?.(label)
  }

  return (
    <section
      className="hero-section relative w-full overflow-hidden"
      onMouseEnter={pause}
      onMouseLeave={resume}
      aria-labelledby="hero-title"
    >
      {/* ── Background: landmark photograph ──────────────────────── */}
      <LandmarkImage
        landmark={currentLandmark}
        isTransitioning={isTransitioning}
      />

      {/* ── Primary content overlay (dark + subtle green tint) ─────── */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(165deg, rgba(6,13,26,0.91) 0%, rgba(4,18,18,0.82) 50%, rgba(6,13,26,0.76) 100%)',
        }}
      />

      {/* ── Bottom vignette — blends hero edge into page bg ──────── */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 inset-x-0 h-28 pointer-events-none"
        style={{
          background: 'linear-gradient(to top, rgba(6,13,26,1) 0%, transparent 100%)',
        }}
      />

      {/* ── Ambient green glow — upper-left ─────────────────────── */}
      <div
        aria-hidden="true"
        className="absolute -top-16 -left-16 w-72 h-72 rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(0,106,78,0.10) 0%, transparent 70%)',
        }}
      />

      {/* ── Content column — centered ────────────────────────────── */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-4 sm:px-6 pb-10 landscape:pb-4">

        {/* Government attribution badge */}
        <div
          className="mb-5 landscape:hidden px-3.5 py-1 rounded-full text-[11px] font-semibold tracking-wider"
          style={{
            background:  'rgba(0,106,78,0.14)',
            border:      '1px solid rgba(0,106,78,0.28)',
            color:       '#4ADE80',
            letterSpacing: '0.05em',
          }}
        >
          {isBn ? 'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার' : 'Government of the People\'s Republic of Bangladesh'}
        </div>

        {/* Portal title */}
        <h1
          id="hero-title"
          className={cn(
            'text-center font-bold text-white mb-3 landscape:mb-2',
            isBn ? 'font-bengali' : '',
          )}
          style={{
            fontSize:   'clamp(18px, 3.8vw, 42px)',
            lineHeight: isBn ? 1.45 : 1.18,
            letterSpacing: '-0.015em',
            maxWidth: '680px',
          }}
        >
          {isBn
            ? 'বাংলাদেশ সরকারি নীতি প্রশ্নোত্তর'
            : 'Bangladesh Government Policy Q&A'}
        </h1>

        {/* Subtitle */}
        <p
          className={cn('text-center text-white/50 mb-7 landscape:hidden', isBn ? 'font-bengali' : '')}
          style={{
            fontSize:   'clamp(13px, 1.4vw, 16px)',
            lineHeight: isBn ? 1.85 : 1.6,
            maxWidth:   '500px',
          }}
        >
          {isBn
            ? 'সরকারি নীতি, আইন ও বিধিমালা সম্পর্কে প্রশ্ন করুন — আনুষ্ঠানিক উৎস থেকে উত্তর পান'
            : 'Ask questions about government policies, acts, and regulations — answers sourced from official government documents'}
        </p>

        {/* ── Search box ──────────────────────────────────────────── */}
        <div
          className="w-full"
          style={{ maxWidth: '780px' }}
          role="search"
        >
          <div
            className="flex items-center rounded-xl overflow-hidden transition-all duration-200"
            style={{
              background:      'rgba(6,13,26,0.72)',
              border:          '1px solid rgba(255,255,255,0.13)',
              backdropFilter:  'blur(18px)',
              WebkitBackdropFilter: 'blur(18px)',
            }}
          >
            {/* Search icon */}
            <span className="pl-4 shrink-0 text-white/30 pointer-events-none">
              <Search className="w-5 h-5" aria-hidden="true" />
            </span>

            {/* Text input */}
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t('search.placeholder')}
              aria-label={isBn ? 'প্রশ্ন করুন' : 'Ask a policy question'}
              className={cn(
                'flex-1 bg-transparent text-white placeholder-white/28',
                'focus:outline-none focus:ring-0',
                'px-3',
                isBn ? 'font-bengali' : '',
              )}
              style={{
                height:   'clamp(52px, 6vh, 62px)',
                fontSize: 'clamp(14px, 1.4vw, 16px)',
              }}
            />

            {/* Mic + Submit */}
            <div className="flex items-center gap-1.5 pr-2 shrink-0">
              <MicButton
                recState={recState}
                onStart={start}
                onStop={stop}
              />
              <button
                type="button"
                onClick={submit}
                disabled={isLoading || !query.trim()}
                className={cn(
                  'flex items-center gap-2 rounded-lg font-semibold text-white',
                  'bg-bd-green hover:bg-[#008060]',
                  'disabled:opacity-45 disabled:cursor-not-allowed',
                  'transition-all duration-150',
                  'px-4 sm:px-5',
                )}
                style={{ height: 'clamp(40px, 5vh, 48px)', fontSize: '14px' }}
                aria-label={t('search.button')}
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Search className="w-4 h-4" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">{t('search.button')}</span>
              </button>
            </div>
          </div>

          {/* Voice status messages */}
          {recState === 'recording' && (
            <div className="mt-2 flex items-center gap-2 text-[11px] text-bd-red">
              <span className="w-1.5 h-1.5 rounded-full bg-bd-red animate-pulse shrink-0" aria-hidden="true" />
              {t('voice.recording')}
            </div>
          )}
          {recState === 'processing' && (
            <div className="mt-2 text-[11px] text-white/40">{t('voice.processing')}</div>
          )}

          {/* Popular search chips */}
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <span
              className="text-[11px] text-white/30 shrink-0"
              aria-label={t('search.popular')}
            >
              {t('search.popular')}:
            </span>
            {POPULAR_CHIPS.map(({ key, i18nKey }) => (
              <button
                key={key}
                type="button"
                onClick={() => quickSearch(t(i18nKey))}
                className="text-[11px] text-white/50 hover:text-white hover:border-white/25 rounded-full px-3 py-1 transition-all duration-150"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border:     '1px solid rgba(255,255,255,0.09)',
                }}
              >
                {t(i18nKey)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom strip: landmark identity + navigation dots ────── */}
      <div className="absolute bottom-3 inset-x-0 flex items-center justify-between px-4 sm:px-6 pointer-events-none">
        {/* Landmark name (left, very subtle) */}
        <div
          className="flex items-center gap-1.5 text-white/35 pointer-events-auto"
          style={{
            fontSize:   '11px',
            opacity:    isTransitioning ? 0 : 1,
            transition: 'opacity 500ms ease',
          }}
        >
          <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span className="truncate max-w-[180px] sm:max-w-none">
            {isBn ? currentLandmark?.nameBn : currentLandmark?.name}
          </span>
        </div>

        {/* Navigation dots (right) */}
        <nav
          className="flex items-center gap-1.5 pointer-events-auto"
          aria-label="Landmark slideshow navigation"
        >
          {LANDMARKS.map((lm, i) => (
            <button
              key={lm.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`View ${lm.name}`}
              aria-current={i === currentIndex ? 'true' : 'false'}
              className="rounded-full transition-all duration-250 focus-visible:outline-2 focus-visible:outline-white"
              style={{
                width:      i === currentIndex ? '16px' : '5px',
                height:     '5px',
                background: i === currentIndex
                  ? (currentLandmark?.accentColor ?? '#006A4E')
                  : 'rgba(255,255,255,0.25)',
                border:  'none',
                padding: 0,
                cursor:  'pointer',
                flexShrink: 0,
              }}
            />
          ))}
        </nav>
      </div>
    </section>
  )
}
