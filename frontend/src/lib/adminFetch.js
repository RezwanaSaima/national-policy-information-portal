/**
 * Fetch wrapper that injects the admin JWT on every request.
 * Drop-in replacement for `fetch` in admin section components.
 *
 * Usage:
 *   import { adminFetch } from '@/lib/adminFetch'
 *   const data = await adminFetch('/api/v1/admin/crawlers').then(r => r.json())
 */

import { useAuthStore } from '@/store/useAuthStore'

export function adminFetch(url, options = {}) {
  const token = useAuthStore.getState().token

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  return fetch(url, { ...options, headers })
}
