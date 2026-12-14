import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { CheckCircle, ArrowRight, Mic, FileText } from 'lucide-react'

function KeyPoint({ text, index }) {
  return (
    <motion.li
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.24, delay: 0.1 + index * 0.06 }}
      className="flex items-start gap-2.5"
      style={{ color: 'rgba(255,255,255,0.68)', fontSize: '13px', lineHeight: 1.65 }}
    >
      <CheckCircle
        className="w-3.5 h-3.5 mt-0.5 shrink-0"
        style={{ color: '#4ADE80' }}
        aria-hidden="true"
      />
      {text}
    </motion.li>
  )
}

export function VoiceAnswer({ answer: data, onReset }) {
  const navigate     = useNavigate()
  const sourceCount  = (data.sources ?? []).length
  const keyPoints    = data.keyPoints ?? data.key_points ?? []

  const goToChat = () => {
    navigate('/search', {
      state: { prefillQuestion: data.question },
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
      className="w-full space-y-4"
    >
      {/* Answer card */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: '#F8FAFC',
          boxShadow:  '0 4px 20px rgba(0,0,0,0.22)',
        }}
      >
        {/* Header band */}
        <div
          className="flex items-center justify-between px-5 py-3"
          style={{ background: '#006A4E' }}
        >
          <div className="flex items-center gap-2">
            <FileText className="w-3.5 h-3.5" style={{ color: 'rgba(255,255,255,0.70)' }} aria-hidden="true" />
            <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.80)' }}>
              Official Response
            </span>
          </div>
          {sourceCount > 0 && (
            <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.55)' }}>
              {sourceCount} source{sourceCount === 1 ? '' : 's'}
            </span>
          )}
        </div>

        <div className="px-5 py-5">
          {/* Answer text */}
          {data.answer && (
            <p
              className="leading-relaxed mb-4"
              style={{ color: '#1E293B', fontSize: '14px', lineHeight: 1.75 }}
            >
              {data.answer}
            </p>
          )}

          {/* Key points */}
          {keyPoints.length > 0 && (
            <div>
              <p
                className="text-[9px] font-bold uppercase tracking-widest mb-3"
                style={{ color: '#64748B' }}
              >
                Key points
              </p>
              <ul className="space-y-2">
                {keyPoints.map((pt, i) => (
                  <KeyPoint key={i} text={typeof pt === 'string' ? pt : pt.point ?? JSON.stringify(pt)} index={i} />
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Action row */}
      <div className="flex gap-3">
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-medium hover:opacity-78 transition-opacity"
          style={{
            background: 'rgba(255,255,255,0.06)',
            color:      'rgba(255,255,255,0.55)',
            border:     '1px solid rgba(255,255,255,0.10)',
          }}
        >
          <Mic className="w-3.5 h-3.5" aria-hidden="true" />
          Ask another
        </button>

        <button
          onClick={goToChat}
          className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-[13px] font-semibold hover:opacity-88 transition-opacity"
          style={{ background: '#006A4E', color: '#FFFFFF' }}
        >
          Continue in Q&amp;A
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

    </motion.div>
  )
}
