import { useState, useRef, useCallback, useEffect } from 'react'
import { transcribe }                from '../../../services/voiceService.js'
import { search, normalizeSearchResponse } from '../../../services/chatService.js'

// Codec preference: opus gives the smallest files with best speech quality
const MIME_PREF = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/ogg;codecs=opus',
  'audio/mp4',
]

function getSupportedMime() {
  if (typeof MediaRecorder === 'undefined') return ''
  for (const m of MIME_PREF) {
    if (MediaRecorder.isTypeSupported(m)) return m
  }
  return ''
}

/**
 * Full voice Q&A state machine.
 *
 * Phases:
 *   idle → recording → transcribing → editing → processing → answered
 *                                             ↘ error (any stage)
 *   (reset from any phase returns to idle)
 */
export function useVoiceFlow() {
  const [phase,           setPhase]          = useState('idle')
  const [editedText,      setEditedText]     = useState('')
  const [processingStep,  setProcessingStep] = useState(-1)
  const [answer,          setAnswer]         = useState(null)
  const [error,           setError]          = useState(null)
  const [duration,        setDuration]       = useState(0)

  const recorderRef = useRef(null)
  const chunksRef   = useRef([])
  const streamRef   = useRef(null)
  const mimeRef     = useRef('')
  const timerRef    = useRef(null)

  /* Recording duration timer */
  useEffect(() => {
    if (phase === 'recording') {
      setDuration(0)
      timerRef.current = setInterval(() => setDuration(d => d + 1), 1000)
    } else {
      clearInterval(timerRef.current)
    }
    return () => clearInterval(timerRef.current)
  }, [phase])

  const stopMicStream = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null
  }, [])

  /* ── Start recording ────────────────────────────────────────────────── */
  const startRecording = useCallback(async () => {
    setError(null)
    setAnswer(null)
    setEditedText('')

    let stream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
    } catch {
      setError('Microphone access was denied. Please allow microphone access in your browser settings and try again.')
      setPhase('error')
      return
    }

    streamRef.current  = stream
    mimeRef.current    = getSupportedMime()
    chunksRef.current  = []

    const options  = mimeRef.current ? { mimeType: mimeRef.current } : undefined
    const recorder = new MediaRecorder(stream, options)
    recorderRef.current = recorder

    recorder.ondataavailable = e => {
      if (e.data.size > 0) chunksRef.current.push(e.data)
    }

    recorder.onstop = async () => {
      stopMicStream()
      setPhase('transcribing')

      const blob = new Blob(chunksRef.current, { type: mimeRef.current || 'audio/webm' })

      try {
        const text = await transcribe(blob, 'recording.webm')
        if (!text) throw new Error('No speech was detected. Please speak clearly and try again.')
        setEditedText(text)
        setPhase('editing')
      } catch (err) {
        setError(err.message || 'Unable to transcribe the audio. Please try again.')
        setPhase('error')
      }
    }

    recorder.start()
    setPhase('recording')
  }, [stopMicStream])

  /* ── Stop recording ─────────────────────────────────────────────────── */
  const stopRecording = useCallback(() => {
    const rec = recorderRef.current
    if (rec && rec.state !== 'inactive') rec.stop()
    recorderRef.current = null
    // phase transitions to 'transcribing' inside recorder.onstop
  }, [])

  /* ── Submit question to search API ─────────────────────────────────── */
  const submit = useCallback(async (question) => {
    setPhase('processing')
    setProcessingStep(0)

    const t1 = setTimeout(() => setProcessingStep(1), 900)
    const t2 = setTimeout(() => setProcessingStep(2), 1800)

    try {
      const raw  = await search({ q: question, language: 'both', limit: 6 })
      const data = normalizeSearchResponse(raw)

      clearTimeout(t1)
      clearTimeout(t2)
      setProcessingStep(3)
      await new Promise(r => setTimeout(r, 500))

      setAnswer({ ...data, question })
      setPhase('answered')
    } catch (err) {
      clearTimeout(t1)
      clearTimeout(t2)
      setError(err.message || 'Unable to retrieve an answer. Please check your connection and try again.')
      setPhase('error')
    }
  }, [])

  /* ── Submit typed text (used from error fallback) ───────────────────── */
  const submitText = useCallback((text) => {
    const q = text.trim()
    if (!q) return
    setError(null)
    setEditedText(q)
    submit(q)
  }, [submit])

  /* ── Reset to idle ──────────────────────────────────────────────────── */
  const reset = useCallback(() => {
    clearInterval(timerRef.current)
    const rec = recorderRef.current
    if (rec && rec.state !== 'inactive') rec.stop()
    recorderRef.current = null
    stopMicStream()
    setPhase('idle')
    setEditedText('')
    setProcessingStep(-1)
    setAnswer(null)
    setError(null)
    setDuration(0)
  }, [stopMicStream])

  return {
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
  }
}
