import { motion, AnimatePresence } from 'motion/react'
import { Mic, Square } from 'lucide-react'

/**
 * The primary voice interaction button.
 * 52px — between the 48–56px spec range.
 * Recording state: green fill + two slow pulse rings.
 */
export function MicButton({ phase, onStart, onStop }) {
  const isRecording = phase === 'recording'
  const isIdle      = phase === 'idle'
  const disabled    = !isRecording && !isIdle

  return (
    <div className="relative flex items-center justify-center" style={{ width: 80, height: 80 }}>

      {/* Pulse rings — only while recording, not aggressive */}
      <AnimatePresence>
        {isRecording && (
          <>
            <motion.span
              key="ring-1"
              className="absolute inset-0 rounded-full"
              style={{ border: '1.5px solid rgba(0,106,78,0.50)' }}
              initial={{ opacity: 0.7, scale: 1 }}
              animate={{ opacity: 0,   scale: 1.7 }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
            />
            <motion.span
              key="ring-2"
              className="absolute inset-0 rounded-full"
              style={{ border: '1px solid rgba(0,106,78,0.30)' }}
              initial={{ opacity: 0.5, scale: 1 }}
              animate={{ opacity: 0,   scale: 2.1 }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut', delay: 0.6 }}
            />
          </>
        )}
      </AnimatePresence>

      {/* Button */}
      <motion.button
        whileTap={disabled ? {} : { scale: 0.92 }}
        onClick={isRecording ? onStop : (isIdle ? onStart : undefined)}
        disabled={disabled}
        className="relative z-10 flex items-center justify-center rounded-full"
        style={{
          width:      52,
          height:     52,
          background: isRecording
            ? '#006A4E'
            : 'rgba(255,255,255,0.07)',
          border:     `2px solid ${isRecording
            ? 'rgba(0,106,78,0.80)'
            : 'rgba(255,255,255,0.14)'}`,
          boxShadow:  isRecording
            ? '0 0 0 5px rgba(0,106,78,0.18), 0 4px 16px rgba(0,106,78,0.35)'
            : '0 2px 12px rgba(0,0,0,0.30)',
          cursor:     disabled ? 'not-allowed' : 'pointer',
          transition: 'background 280ms ease, border 280ms ease, box-shadow 280ms ease',
        }}
        aria-label={isRecording ? 'Stop recording' : 'Start voice recording'}
        aria-pressed={isRecording}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isRecording ? (
            <motion.span
              key="stop"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={  { opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.18 }}
            >
              <Square
                className="w-5 h-5"
                style={{ color: '#FFFFFF', fill: '#FFFFFF' }}
                aria-hidden="true"
              />
            </motion.span>
          ) : (
            <motion.span
              key="mic"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={  { opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.18 }}
            >
              <Mic
                className="w-5 h-5"
                style={{ color: disabled ? 'rgba(255,255,255,0.25)' : '#E2E8F0' }}
                aria-hidden="true"
              />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

    </div>
  )
}
