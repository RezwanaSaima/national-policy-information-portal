import { useState, useRef, useCallback, useEffect } from 'react'
import { Search, Loader2, Paperclip } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { MicButton } from '@/components/common/MicButton'
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder'
import { cn } from '@/lib/utils'

export function ChatInput({ onSubmit, isLoading }) {
  const { t, i18n } = useTranslation()
  const isBn = i18n.language === 'bn'
  const [query, setQuery] = useState('')
  const textareaRef = useRef(null)

  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = `${Math.min(ta.scrollHeight, 128)}px`
  }, [query])

  const handleTranscript = useCallback((text) => setQuery(text), [])
  const { recState, start, stop } = useVoiceRecorder({ onTranscript: handleTranscript })

  const submit = useCallback(() => {
    const q = query.trim()
    if (!q || isLoading) return
    onSubmit?.(q)
    setQuery('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }, [query, isLoading, onSubmit])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  const canSubmit = !!query.trim() && !isLoading

  return (
    <div
      className="shrink-0 px-4 lg:px-6 py-3"
      style={{
        borderTop: '1px solid rgba(255,255,255,0.06)',
        background: 'rgba(6,13,26,0.82)',
        backdropFilter: 'blur(16px)',
      }}
    >
      <div className="mx-auto" style={{ maxWidth: '920px' }}>
        {/* Voice status */}
        {recState === 'recording' && (
          <div className="mb-2 flex items-center gap-2 text-[11px] text-bd-red">
            <span className="w-1.5 h-1.5 rounded-full bg-bd-red animate-pulse shrink-0" aria-hidden="true" />
            {t('voice.recording')}
          </div>
        )}
        {recState === 'processing' && (
          <div className="mb-2 text-[11px] text-white/38">{t('voice.processing')}</div>
        )}

        {/* Input row */}
        <div
          className="flex items-end gap-2 rounded-xl overflow-hidden"
          style={{
            background: 'rgba(11,22,40,0.82)',
            border: `1px solid ${canSubmit ? 'rgba(0,106,78,0.35)' : 'rgba(255,255,255,0.10)'}`,
            transition: 'border-color 200ms ease',
          }}
        >
          <textarea
            ref={textareaRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isBn
                ? 'সরকারি নীতি, আইন বা বিধিমালা সম্পর্কে প্রশ্ন করুন…'
                : 'Ask about government policies, acts, or regulations…'
            }
            aria-label={isBn ? 'নীতি প্রশ্ন' : 'Ask a policy question'}
            rows={1}
            className={cn(
              'flex-1 bg-transparent text-white placeholder-white/28 resize-none',
              'focus:outline-none focus:ring-0 px-4 py-4 scrollbar-hide',
              isBn ? 'font-bengali' : '',
            )}
            style={{
              fontSize: isBn ? '14px' : '15px',
              lineHeight: isBn ? 1.88 : 1.62,
              minHeight: '54px',
              maxHeight: '128px',
            }}
          />

          <div className="flex items-end gap-1 pr-2 pb-2 shrink-0">
            {/* Attachment — future capability, disabled */}
            <button
              type="button"
              disabled
              className="flex items-center justify-center w-9 h-9 rounded-lg"
              style={{ color: 'rgba(255,255,255,0.18)', cursor: 'not-allowed' }}
              title={isBn ? 'ফাইল সংযুক্ত করুন' : 'Attach file'}
              aria-label={isBn ? 'ফাইল সংযুক্ত করুন' : 'Attach file (coming soon)'}
            >
              <Paperclip className="w-4 h-4" aria-hidden="true" />
            </button>

            <MicButton recState={recState} onStart={start} onStop={stop} />

            {/* Submit */}
            <button
              type="button"
              onClick={submit}
              disabled={!canSubmit}
              className={cn(
                'flex items-center justify-center w-9 h-9 rounded-lg transition-all duration-150',
                canSubmit
                  ? 'bg-bd-green hover:bg-[#008060] text-white'
                  : 'text-white/22 cursor-not-allowed',
              )}
              style={canSubmit ? {} : { background: 'rgba(255,255,255,0.05)' }}
              aria-label={isBn ? 'প্রশ্ন জমা দিন' : 'Submit question'}
            >
              {isLoading
                ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                : <Search className="w-4 h-4" aria-hidden="true" />
              }
            </button>
          </div>
        </div>

        {/* Keyboard hint */}
        <p className="mt-1.5 text-[10px] text-white/30 text-center">
          {isBn ? 'Enter → জমা দিন · Shift+Enter → নতুন লাইন' : 'Enter to submit · Shift+Enter for new line'}
        </p>
      </div>
    </div>
  )
}
