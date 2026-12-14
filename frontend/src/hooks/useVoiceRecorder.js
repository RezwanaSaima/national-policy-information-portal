import { useState, useRef, useCallback } from 'react'
import { transcribe } from '../services/voiceService.js'

// Prefer opus codecs — best quality/size for speech; fall back gracefully
const MIME_PREFERENCE = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/ogg;codecs=opus',
  'audio/mp4',
]

function getSupportedMime() {
  if (typeof MediaRecorder === 'undefined') return ''
  for (const mime of MIME_PREFERENCE) {
    if (MediaRecorder.isTypeSupported(mime)) return mime
  }
  return ''
}

/**
 * Records audio from the browser microphone and sends it to Groq Whisper
 * for transcription. Calls onTranscript(text) when done.
 *
 * Returned state: 'idle' | 'recording' | 'processing' | 'error'
 */
export function useVoiceRecorder({ onTranscript }) {
  const [recState, setRecState] = useState('idle')
  const [error, setError] = useState(null)
  const recorderRef = useRef(null)
  const chunksRef = useRef([])
  const mimeTypeRef = useRef('')

  const start = useCallback(async () => {
    setError(null)

    let stream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
    } catch {
      setError('Microphone access was denied. Please allow microphone access and try again.')
      setRecState('error')
      return
    }

    const mimeType = getSupportedMime()
    mimeTypeRef.current = mimeType
    chunksRef.current = []

    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data)
    }

    recorder.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop())
      setRecState('processing')

      const blob = new Blob(chunksRef.current, { type: mimeTypeRef.current || 'audio/webm' })

      try {
        const text = await transcribe(blob, 'recording.webm')
        onTranscript(text)
        setRecState('idle')
      } catch (err) {
        setError(err.message || 'Transcription failed. Please try again.')
        setRecState('error')
      }
    }

    recorder.start()
    recorderRef.current = recorder
    setRecState('recording')
  }, [onTranscript])

  const stop = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop()
    }
    recorderRef.current = null
  }, [])

  const clearError = useCallback(() => {
    setError(null)
    setRecState('idle')
  }, [])

  return { recState, error, start, stop, clearError }
}
