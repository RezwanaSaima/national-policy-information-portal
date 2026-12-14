import { useRef, useEffect } from 'react'
import { ArrowRight, RotateCcw } from 'lucide-react'

export function TranscriptionEditor({ text, onChange, onSubmit, onReset }) {
  const textareaRef = useRef(null)

  /* Auto-focus the textarea when this view mounts */
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.focus()
    // Place cursor at end
    el.setSelectionRange(el.value.length, el.value.length)
  }, [])

  /* Auto-grow textarea height */
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [text])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (text.trim()) onSubmit(text.trim())
    }
  }

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0

  return (
    <div className="w-full space-y-4">

      {/* Section label */}
      <div>
        <p
          className="text-[10px] font-bold uppercase tracking-widest mb-1"
          style={{ color: 'rgba(255,255,255,0.28)' }}
        >
          Your question
        </p>
        <p style={{ color: 'rgba(255,255,255,0.36)', fontSize: '12px' }}>
          Edit if needed, then tap "Ask this question"
        </p>
      </div>

      {/* Editable transcription */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: 'rgba(255,255,255,0.05)',
          border:     '1.5px solid rgba(0,106,78,0.35)',
          boxShadow:  '0 0 0 4px rgba(0,106,78,0.08)',
        }}
      >
        <textarea
          ref={textareaRef}
          value={text}
          onChange={e => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={3}
          className="block w-full px-5 py-4 resize-none outline-none"
          style={{
            background:  'transparent',
            color:       '#F0F4F8',
            fontSize:    '15px',
            lineHeight:  1.65,
            caretColor:  '#4ADE80',
            minHeight:   88,
          }}
          aria-label="Edit your transcribed question"
          spellCheck="true"
        />
        <div
          className="flex items-center justify-end px-4 py-2.5"
          style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
        >
          <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.22)' }}>
            {wordCount} {wordCount === 1 ? 'word' : 'words'} · Enter to submit
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-medium hover:opacity-78 transition-opacity"
          style={{
            background: 'rgba(255,255,255,0.05)',
            color:      'rgba(255,255,255,0.46)',
            border:     '1px solid rgba(255,255,255,0.09)',
          }}
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Start over
        </button>

        <button
          onClick={() => text.trim() && onSubmit(text.trim())}
          disabled={!text.trim()}
          className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-[13px] font-semibold hover:opacity-88 transition-opacity"
          style={{
            background: text.trim() ? '#006A4E' : 'rgba(255,255,255,0.05)',
            color:      text.trim() ? '#FFFFFF'  : 'rgba(255,255,255,0.25)',
            border:     'none',
          }}
          aria-disabled={!text.trim()}
        >
          Ask this question
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

    </div>
  )
}
