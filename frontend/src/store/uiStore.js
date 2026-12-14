import { create } from 'zustand'

export const useUIStore = create((set) => ({
  language: 'en',
  sidebarOpen: true,
  darkMode: true,

  setLanguage: (lang) => set({ language: lang }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
}))
