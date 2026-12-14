import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { X, Activity } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher'
import { SidebarLandmark }  from '@/components/landmarks'
import { SidebarNav }       from './SidebarNav'

/**
 * Mobile navigation drawer — slides in from the left.
 * Mirrors AppSidebar structure so navigation and landmark are consistent.
 *
 * Controlled externally: open/onClose props managed by AppShell via uiStore.
 * Trap focus and lock body scroll when open.
 */
export function MobileNavigation({ open, onClose }) {
  const { t } = useTranslation()

  // Lock body scroll while drawer is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
      return () => { document.body.style.overflow = '' }
    }
  }, [open])

  // Close on Escape
  useEffect(() => {
    if (!open) return
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onClose])

  return (
    <>
      {/* ── Backdrop ────────────────────────────────────────────── */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          'fixed inset-0 z-modal bg-black/65 backdrop-blur-sm transition-opacity duration-300 md:hidden',
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
        )}
      />

      {/* ── Drawer ──────────────────────────────────────────────── */}
      <aside
        id="mobile-nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={t('nav.label')}
        className={cn(
          'fixed inset-y-0 left-0 z-modal w-72 flex flex-col',
          'bg-navy-950 border-r border-white/[0.07]',
          'transform transition-transform duration-300',
          'ease-expo-out md:hidden',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* ── Drawer header ───────────────────────────────────── */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-white/[0.06] shrink-0">
          <div>
            <p className="text-[11px] font-extrabold text-white tracking-[0.08em] uppercase">
              {t('brand.acronym')}
            </p>
            <p className="text-[9px] text-white/35 mt-px">{t('brand.tagline')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-white/50 hover:text-white hover:bg-white/[0.08] transition-colors"
            aria-label={t('nav.closeMenu')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ── Navigation ──────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto scrollbar-hide px-2 py-3">
          <SidebarNav onNavigate={onClose} />
        </div>

        {/* ── Landmark card ───────────────────────────────────── */}
        <div className="shrink-0">
          <div className="px-3 mb-1">
            <p className="text-[9px] font-semibold text-white/25 uppercase tracking-widest">
              Bangladesh Heritage
            </p>
          </div>
          <SidebarLandmark heightDesktop={120} heightMobile={120} />
        </div>

        {/* ── Bottom utilities ────────────────────────────────── */}
        <div className="shrink-0 px-3 py-3 border-t border-white/[0.06] space-y-2.5">
          <LanguageSwitcher className="w-full justify-center" />

          <div
            className="flex items-center gap-2 px-2 py-1.5 rounded-lg"
            style={{ background: 'rgba(255,255,255,0.03)' }}
          >
            <Activity className="w-3 h-3 text-bd-green shrink-0" aria-hidden="true" />
            <span className="text-[10px] font-semibold text-white/35 uppercase tracking-wider">
              {t('portal.status')}
            </span>
            <div className="flex items-center gap-1 ml-auto">
              <span className="w-1.5 h-1.5 rounded-full bg-bd-green animate-pulse-soft" aria-hidden="true" />
              <span className="text-[10px] text-white/40">{t('portal.statusOnline')}</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
