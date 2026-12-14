import { motion } from 'motion/react'

/** Formats elapsed seconds as m:ss */
function fmtTime(secs) {
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

/** Three animated dots for "Listening..." */
function PulseDots() {
  return (
    <span className="inline-flex items-end gap-0.5 ml-0.5" aria-hidden="true">
      {[0, 1, 2].map(i => (
        <motion.span
          key={i}
          className="block rounded-full"
          style={{ width: 3, height: 3, background: '#4ADE80' }}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </span>
  )
}

export function RecordingState({ duration }) {
  return (
    <div className="flex flex-col items-center gap-4" aria-live="polite">

      {/* Listening label */}
      <div className="flex items-center gap-2">
        <motion.span
          className="block rounded-full"
          style={{ width: 8, height: 8, background: '#F42A41' }}
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 1.4, repeat: Infinity }}
          aria-hidden="true"
        />
        <span
          className="font-medium flex items-center"
          style={{ color: '#E2E8F0', fontSize: '15px' }}
        >
          Listening
          <PulseDots />
        </span>
      </div>

      {/* Timer */}
      <div
        className="font-mono font-semibold tabular-nums"
        style={{ color: 'rgba(255,255,255,0.35)', fontSize: '22px', letterSpacing: '0.06em' }}
        aria-label={`Recording duration: ${fmtTime(duration)}`}
      >
        {fmtTime(duration)}
      </div>

      {/* Hint */}
      <p className="text-center" style={{ color: 'rgba(255,255,255,0.28)', fontSize: '12.5px' }}>
        Tap the button to stop recording
      </p>

    </div>
  )
}
