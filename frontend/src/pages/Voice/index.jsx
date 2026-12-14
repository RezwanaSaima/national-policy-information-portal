import { AnimatePresence, motion } from 'motion/react'
import { Loader2 } from 'lucide-react'
import { AppShell }             from '@/components/layout'
import { MicButton }            from './components/MicButton'
import { RecordingState }       from './components/RecordingState'
import { TranscriptionEditor }  from './components/TranscriptionEditor'
import { ProcessingSteps }      from './components/ProcessingSteps'
import { VoiceAnswer }          from './components/VoiceAnswer'
import { VoiceError }           from './components/VoiceError'
import { useVoiceFlow }         from './hooks/useVoiceFlow'

const TRANSITION = { duration: 0.28, ease: [0.16, 1, 0.3, 1] }

function Slide({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{    opacity: 0, y: -8 }}
      transition={TRANSITION}
      className="w-full"
    >
      {children}
    </motion.div>
  )
}

function IdleHint() {
  return (
    <Slide>
      <div className="text-center space-y-1">
        <p style={{ color: 'rgba(255,255,255,0.50)', fontSize: '13.5px' }}>
          Tap the microphone and speak your policy question
        </p>
        <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '12px' }}>
          Speak clearly in English or Bengali
        </p>
      </div>
    </Slide>
  )
}

function TranscribingView() {
  return (
    <Slide>
      <div className="flex flex-col items-center gap-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
        >
          <Loader2 className="w-7 h-7" style={{ color: '#4ADE80' }} aria-hidden="true" />
        </motion.div>
        <p
          className="text-center"
          style={{ color: 'rgba(255,255,255,0.52)', fontSize: '14px' }}
          aria-live="polite"
        >
          Transcribing your question…
        </p>
      </div>
    </Slide>
  )
}

export default function VoicePage() {
  const {
    phase,
    editedText, setEditedText,
    processingStep,
    answer,
    error,
    duration,
    startRecording,
    stopRecording,
    submit,
    submitText,
    reset,
  } = useVoiceFlow()

  const showMicButton = phase === 'idle' || phase === 'recording'
  const showRecording = phase === 'recording'
  const showIdle      = phase === 'idle'

  return (
    <AppShell>
      <div className="h-full overflow-y-auto scrollbar-thin">

        {/*
          Portrait:  single centered column (current layout)
          Landscape: two columns — mic/title on left, content on right
        */}
        <div className="min-h-full flex flex-col landscape:flex-row landscape:items-stretch">

          {/* ── Left panel: title + mic ─────────────────────────────── */}
          <div
            className="flex flex-col items-center justify-center px-6 py-10
                       landscape:w-64 landscape:shrink-0 landscape:py-8 landscape:px-8
                       landscape:border-r landscape:border-white/[0.06]"
          >
            {/* Page title */}
            <div className="text-center mb-8 landscape:mb-6">
              <h1
                className="font-bold mb-1 landscape:text-base"
                style={{ color: '#F0F4F8', fontSize: '20px' }}
              >
                Voice Policy Search
              </h1>
              <p style={{ color: 'rgba(255,255,255,0.32)', fontSize: '13px' }}>
                Bangladesh Government Documents
              </p>
            </div>

            {/* Mic button */}
            <AnimatePresence mode="wait">
              {showMicButton && (
                <motion.div
                  key="mic"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{    opacity: 0, scale: 0.85 }}
                  transition={TRANSITION}
                  className="mb-6 landscape:mb-4"
                >
                  <MicButton
                    phase={phase}
                    onStart={startRecording}
                    onStop={stopRecording}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Recording waveform — lives in left column always */}
            <AnimatePresence mode="wait">
              {showRecording && (
                <Slide key="recording">
                  <RecordingState duration={duration} />
                </Slide>
              )}
            </AnimatePresence>
          </div>

          {/* ── Right panel: phase-specific content ─────────────────── */}
          <div
            className="w-full px-6 pb-10
                       landscape:flex-1 landscape:flex landscape:flex-col landscape:justify-center
                       landscape:px-10 landscape:py-8 landscape:max-w-lg"
          >
            <AnimatePresence mode="wait">

              {showIdle && !showRecording && (
                <Slide key="idle">
                  <IdleHint />
                </Slide>
              )}

              {phase === 'transcribing' && (
                <Slide key="transcribing">
                  <TranscribingView />
                </Slide>
              )}

              {phase === 'editing' && (
                <Slide key="editing">
                  <TranscriptionEditor
                    text={editedText}
                    onChange={setEditedText}
                    onSubmit={submit}
                    onReset={reset}
                  />
                </Slide>
              )}

              {phase === 'processing' && (
                <Slide key="processing">
                  <ProcessingSteps
                    processingStep={processingStep}
                    question={editedText}
                  />
                </Slide>
              )}

              {phase === 'answered' && answer && (
                <Slide key="answered">
                  <VoiceAnswer answer={answer} onReset={reset} />
                </Slide>
              )}

              {phase === 'error' && (
                <Slide key="error">
                  <VoiceError
                    message={error}
                    onRetry={reset}
                    onSubmitText={submitText}
                  />
                </Slide>
              )}

            </AnimatePresence>

            {/* Browser support notice */}
            {typeof MediaRecorder === 'undefined' && (
              <p
                className="mt-10 text-center"
                style={{ color: 'rgba(255,255,255,0.24)', fontSize: '12px' }}
              >
                Voice recording is not supported in this browser. Please use Chrome, Firefox, or Edge.
              </p>
            )}
          </div>

        </div>
      </div>
    </AppShell>
  )
}
