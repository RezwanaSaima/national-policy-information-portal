import { motion, AnimatePresence } from 'motion/react'
import { Check, Loader2 } from 'lucide-react'

const STEPS = [
  'Understanding question',
  'Searching official sources',
  'Checking evidence',
  'Preparing answer',
]

function StepIcon({ state }) {
  if (state === 'done') {
    return (
      <motion.span
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1,   opacity: 1 }}
        className="flex items-center justify-center rounded-full"
        style={{ width: 22, height: 22, background: 'rgba(0,106,78,0.22)', border: '1.5px solid #006A4E' }}
      >
        <Check className="w-3 h-3" style={{ color: '#4ADE80' }} aria-hidden="true" />
      </motion.span>
    )
  }

  if (state === 'active') {
    return (
      <motion.span
        animate={{ rotate: 360 }}
        transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
        className="flex items-center justify-center rounded-full"
        style={{ width: 22, height: 22, background: 'rgba(0,106,78,0.12)', border: '1.5px solid rgba(0,106,78,0.40)' }}
      >
        <Loader2 className="w-3.5 h-3.5" style={{ color: '#4ADE80' }} aria-hidden="true" />
      </motion.span>
    )
  }

  // pending
  return (
    <span
      className="flex items-center justify-center rounded-full"
      style={{ width: 22, height: 22, background: 'rgba(255,255,255,0.04)', border: '1.5px solid rgba(255,255,255,0.10)' }}
    >
      <span className="rounded-full" style={{ width: 5, height: 5, background: 'rgba(255,255,255,0.20)' }} />
    </span>
  )
}

/**
 * processingStep prop: -1 = not started, 0–3 = current active step index.
 * Steps below current index are 'done', current is 'active', above are 'pending'.
 */
export function ProcessingSteps({ processingStep, question }) {
  return (
    <div className="w-full space-y-5">

      {/* Question echo */}
      {question && (
        <div
          className="px-4 py-3 rounded-xl"
          style={{
            background: 'rgba(255,255,255,0.04)',
            border:     '1px solid rgba(255,255,255,0.07)',
          }}
        >
          <p className="text-[10px] font-semibold uppercase tracking-widest mb-1.5" style={{ color: 'rgba(255,255,255,0.28)' }}>
            Processing
          </p>
          <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '13.5px', lineHeight: 1.6 }}>
            &ldquo;{question}&rdquo;
          </p>
        </div>
      )}

      {/* Step list */}
      <div className="space-y-3" role="status" aria-live="polite" aria-label="Processing status">
        <AnimatePresence initial={false}>
          {STEPS.map((label, i) => {
            const state = i < processingStep ? 'done'
                        : i === processingStep ? 'active'
                        : 'pending'
            const visible = i <= processingStep + 1 // show one step ahead (pending)

            return (
              <motion.div
                key={label}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: visible ? 1 : 0.20, x: 0 }}
                transition={{ duration: 0.30, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-3"
              >
                <StepIcon state={state} />
                <span
                  style={{
                    color:    state === 'pending' ? 'rgba(255,255,255,0.24)' : '#E2E8F0',
                    fontSize: '13.5px',
                    fontWeight: state === 'active' ? 500 : 400,
                    transition: 'color 300ms ease',
                  }}
                >
                  {label}
                  {state === 'active' && (
                    <motion.span
                      animate={{ opacity: [1, 0.3, 1] }}
                      transition={{ duration: 1.1, repeat: Infinity }}
                      style={{ marginLeft: 4 }}
                    >
                      …
                    </motion.span>
                  )}
                </span>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  )
}
