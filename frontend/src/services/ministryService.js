import { api } from './api.js'

export function listMinistries() {
  return api.get('/ministries')
}

export function getMinistryById(id) {
  return api.get(`/ministries/${encodeURIComponent(id)}`)
}
