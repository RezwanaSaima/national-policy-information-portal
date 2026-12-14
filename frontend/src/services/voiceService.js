import { api } from './api.js'

export async function transcribe(blob, filename = 'recording.webm') {
  const form = new FormData()
  form.append('audio', blob, filename)
  const data = await api.post('/voice/transcribe', form)
  return data.transcript ?? ''
}
