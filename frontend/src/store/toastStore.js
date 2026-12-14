import { create } from 'zustand'

let _nextId = 0

export const useToastStore = create((set) => ({
  toasts: [],

  addToast: ({ title, description, variant = 'default', duration = 4000 }) => {
    const id = ++_nextId
    set((state) => ({
      toasts: [...state.toasts, { id, title, description, variant, open: true }],
    }))
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.map((t) => (t.id === id ? { ...t, open: false } : t)),
      }))
    }, duration)
    return id
  },

  removeToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }))
  },
}))

export const toast = (opts) => useToastStore.getState().addToast(opts)
