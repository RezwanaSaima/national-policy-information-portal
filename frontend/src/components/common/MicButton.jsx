import { Mic, Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

/**
 * Mic button that lives inside the search input.
 * recState: 'idle' | 'recording' | 'processing' | 'error'
 */
export function MicButton({ recState, onStart, onStop, className = '' }) {
  const { t } = useTranslation()

  const isRecording = recState === 'recording'
  const isProcessing = recState === 'processing'
  const isDisabled = isProcessing

  const handleClick = () => {
    if (isRecording) onStop()
    else if (!isDisabled) onStart()
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isDisabled}
      title={isRecording ? t('voice.stopRecording') : t('voice.startRecording')}
      aria-label={isRecording ? t('voice.stopRecording') : t('voice.startRecording')}
      className={[
        'relative flex items-center justify-center h-7 w-7 rounded-md transition-colors shrink-0',
        isRecording
          ? 'text-red-400 bg-red-500/15 hover:bg-red-500/25'
          : isDisabled
          ? 'text-gray-600 cursor-not-allowed'
          : 'text-gray-400 hover:text-bd-green hover:bg-white/10',
        className,
      ].join(' ')}
    >
      {isProcessing ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Mic className="h-3.5 w-3.5" />
      )}

      {/* Pulse ring while recording */}
      {isRecording && (
        <span className="absolute inset-0 rounded-md animate-ping bg-red-500/25 pointer-events-none" />
      )}
    </button>
  )
}
