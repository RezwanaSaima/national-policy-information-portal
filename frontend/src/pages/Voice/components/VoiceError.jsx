import { useState, useRef, useEffect } from 'react'
import { AlertTriangle, RotateCcw, ArrowRight } from 'lucide-react'

export function VoiceError({ message, onRetry, onSubmitText }) {
  const [fallbackText, setFallbackText] = useState('')
  const textareaRef   = useRef(null)

  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && fallbackText.trim()) {
      e.preventDefault()
      onSubmitText(fallbackText.trim())
    }
  }

  return (
    <div className="w-full space-y-6">

      {/* Error message */}
      <div
        className="flex items-start gap-3 px-4 py-4 rounded-xl"
        style={{
          background: 'rgba(244,42,65,0.09)',
          border:     '1px solid rgba(244,42,65,0.22)',
        }}
        role="alert"
      >
        <AlertTriangle
          className="w-4 h-4 mt-0.5 shrink-0"
          style={{ color: '#F87171' }}
          aria-hidden="true"
        />
        <p style={{ color: '#FCA5A5', fontSize: '13.5px', lineHeight: 1.60 }}>
          {message || 'Unable to transcribe the audio. Please try again.'}
        </p>
      </div>

      {/* Retry button */}
      <button
        onClick={onRetry}
        className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-[13px] font-semibold hover:opacity-88 transition-opacity"
        style={{
          background: 'rgba(255,255,255,0.07)',
          color:      '#E2E8F0',
          border:     '1px solid rgba(255,255,255,0.12)',
        }}
      >
        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
        Try again
      </button>

      {/* Divider */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
        <span className="text-[11px]" style={{ color: 'rgba(255,255,255,0.24)' }}>
          or type your question
        </span>
        <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
      </div>

      {/* Text fallback */}
      <div className="space-y-3">
        <div
          className="rounded-xl overflow-hidden"
          style={{
            background: 'rgba(255,255,255,0.04)',
            border:     '1.5px solid rgba(255,255,255,0.10)',
          }}
        >
          <textarea
            ref={textareaRef}
            rows={3}
            value={fallbackText}
            onChange={e => setFallbackText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your policy question here…"
            className="block w-full px-4 py-3 resize-none outline-none"
            style={{
              background:  'transparent',
              color:       '#F0F4F8',
              fontSize:    '14px',
              lineHeight:  1.65,
              caretColor:  '#4ADE80',
            }}
            aria-label="Type your question"
          />
        </div>

        <button
          onClick={() => fallbackText.trim() && onSubmitText(fallbackText.trim())}
          disabled={!fallbackText.trim()}
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-[13px] font-semibold hover:opacity-88 transition-opacity"
          style={{
            background: fallbackText.trim() ? '#006A4E' : 'rgba(255,255,255,0.04)',
            color:      fallbackText.trim() ? '#FFFFFF'  : 'rgba(255,255,255,0.22)',
          }}
          aria-disabled={!fallbackText.trim()}
        >
          Submit question
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

    </div>
  )
}
