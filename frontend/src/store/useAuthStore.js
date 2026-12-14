import { create } from 'zustand'

const STORAGE_KEY = 'npip_admin_token'

function loadToken() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const { token, expiresAt } = JSON.parse(raw)
    if (Date.now() >= expiresAt) {
      sessionStorage.removeItem(STORAGE_KEY)
      return null
    }
    return token
  } catch {
    return null
  }
}

export const useAuthStore = create((set, get) => ({
  token: loadToken(),

  isAuthenticated: () => Boolean(get().token),

  login: (token, expiresIn) => {
    const expiresAt = Date.now() + expiresIn * 1000
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ token, expiresAt }))
    set({ token })
  },

  logout: () => {
    sessionStorage.removeItem(STORAGE_KEY)
    set({ token: null })
  },
}))
