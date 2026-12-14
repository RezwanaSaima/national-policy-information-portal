import { useState } from 'react'
import { cn } from '@/lib/utils'
import { LANDMARK_FADE_DURATION, CATEGORY_META } from '@/data/landmarks'

/**
 * Renders a landmark photograph with:
 * - CSS crossfade triggered by `isTransitioning` prop
 * - Graceful SVG fallback when the image fails to load
 * - Correct object-fit: cover with configurable focal point
 */
export function LandmarkImage({ landmark, isTransitioning, className, style }) {
  const [imgError, setImgError] = useState(false)
  const [prevId, setPrevId] = useState(landmark?.id)

  // Reset error state when the landmark changes
  if (landmark?.id !== prevId) {
    setPrevId(landmark?.id)
    setImgError(false)
  }

  const opacity   = isTransitioning ? 0 : 1
  const transition = `opacity ${LANDMARK_FADE_DURATION}ms ease`

  if (!landmark) return null

  return (
    <div
      className={cn('absolute inset-0 overflow-hidden', className)}
      style={style}
    >
      {imgError ? (
        <LandmarkFallback landmark={landmark} opacity={opacity} transition={transition} />
      ) : (
        <img
          key={landmark.id}
          src={landmark.image}
          alt={landmark.alt}
          onError={() => setImgError(true)}
          style={{
            width:       '100%',
            height:      '100%',
            objectFit:   'cover',
            objectPosition: landmark.cropPosition ?? 'center',
            opacity,
            transition,
            display:     'block',
            // Prevent layout flash — keep the element but hide it until transition resets
            visibility:  'visible',
          }}
          loading="lazy"
          decoding="async"
        />
      )}
    </div>
  )
}

/** Styled SVG fallback — shown when the image URL fails to resolve */
function LandmarkFallback({ landmark, opacity, transition }) {
  const accent  = landmark.accentColor ?? '#006A4E'
  const catMeta = CATEGORY_META[landmark.category] ?? {}

  return (
    <div
      aria-label={landmark.alt}
      role="img"
      style={{
        width:      '100%',
        height:     '100%',
        background: `linear-gradient(135deg, #060D1A 0%, #0B1628 50%, #102238 100%)`,
        display:    'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity,
        transition,
        position:   'relative',
        overflow:   'hidden',
      }}
    >
      {/* Geometric silhouette pattern — abstract architecture suggestion */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 400"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0.12,
        }}
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Ground line */}
        <line x1="0" y1="360" x2="800" y2="360" stroke={accent} strokeWidth="2" />

        {/* Abstract building silhouette */}
        <rect x="300" y="200" width="200" height="160" fill={accent} />
        <rect x="340" y="150" width="120" height="50"  fill={accent} />
        <rect x="370" y="80"  width="60"  height="70"  fill={accent} />

        {/* Dome / top */}
        <ellipse cx="400" cy="80" rx="40" ry="20" fill={accent} />

        {/* Side wings */}
        <rect x="160" y="240" width="140" height="120" fill={accent} opacity="0.7" />
        <rect x="500" y="240" width="140" height="120" fill={accent} opacity="0.7" />

        {/* Windows row */}
        <rect x="320" y="220" width="20" height="30" fill="#060D1A" opacity="0.8" />
        <rect x="360" y="220" width="20" height="30" fill="#060D1A" opacity="0.8" />
        <rect x="400" y="220" width="20" height="30" fill="#060D1A" opacity="0.8" />
        <rect x="440" y="220" width="20" height="30" fill="#060D1A" opacity="0.8" />
        <rect x="480" y="220" width="20" height="30" fill="#060D1A" opacity="0.8" />

        {/* Decorative rays from top */}
        {[...Array(8)].map((_, i) => (
          <line
            key={i}
            x1="400" y1="60"
            x2={200 + i * 60} y2="0"
            stroke={accent}
            strokeWidth="1"
            opacity="0.4"
          />
        ))}
      </svg>

      {/* Label overlay */}
      <div style={{
        position:   'relative',
        zIndex:     2,
        textAlign:  'center',
        padding:    '16px',
      }}>
        {catMeta.label && (
          <div style={{
            fontSize:       '11px',
            fontWeight:     600,
            letterSpacing:  '0.1em',
            textTransform:  'uppercase',
            color:          accent,
            marginBottom:   '8px',
            opacity:        0.9,
          }}>
            {catMeta.label}
          </div>
        )}
        <div style={{
          fontSize:   '20px',
          fontWeight: 700,
          color:      '#fff',
          lineHeight: 1.3,
          marginBottom: '4px',
        }}>
          {landmark.name}
        </div>
        <div style={{
          fontSize: '13px',
          color:    'rgba(255,255,255,0.55)',
        }}>
          {landmark.location}
        </div>
      </div>
    </div>
  )
}
