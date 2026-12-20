import { useTranslation } from 'react-i18next'
import { Activity } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher'
import { SidebarLandmark }  from '@/components/landmarks'
import { SidebarNav }       from './SidebarNav'
import governmentSeal       from '@/assets/brand/government-seal.jpg'

/**
 * Left application sidebar — 264px wide, full-height.
 *
 * Structure (top → bottom):
 *   1. Brand identity (NPIP logo + government name)
 *   2. Primary + secondary navigation (SidebarNav)
 *   3. Heritage landmark card (SidebarLandmark from Phase 2)
 *   4. Bottom utilities (language switcher, portal status)
 *
 * Hidden on mobile — MobileNavigation provides the drawer equivalent.
 * Shown on md+ via AppShell's `hidden md:flex` wrapper.
 */
export function AppSidebar({ className, landmarkClassName }) {
  const { t } = useTranslation()

  return (
    <aside
      className={cn(
        'w-[264px] shrink-0 flex flex-col h-full',
        'bg-navy-950 border-r border-white/[0.06]',
        className,
      )}
      aria-label="Main navigation"
    >
      {/* ── 1. Brand ─────────────────────────────────────────────── */}
      <div className="px-5 py-4 border-b border-white/[0.06] shrink-0">
        {/* Government seal row */}
        <div className="flex items-center gap-3 mb-0.5">
          {/* Government of Bangladesh seal */}
          <img
            src={governmentSeal}
            alt=""
            aria-hidden="true"
            className="w-9 h-9 shrink-0 rounded-lg object-cover"
            style={{ border: '1px solid rgba(255,255,255,0.10)' }}
          />

          <div className="min-w-0">
            <p className="text-[11px] font-extrabold text-white tracking-[0.08em] uppercase leading-tight">
              {t('brand.acronym')}
            </p>
            <p className="text-[9px] text-white/35 leading-tight mt-px truncate">
              {t('portal.government')}
            </p>
          </div>
        </div>

        {/* Portal full name */}
        <div
          className="mt-2 px-2 py-1.5 rounded-md"
          style={{ background: 'rgba(0,106,78,0.10)', border: '1px solid rgba(0,106,78,0.18)' }}
        >
          <p className="text-[11px] font-semibold text-bd-green leading-tight">
            {t('portal.name1')}
          </p>
          <p className="text-[10px] text-white/40 leading-tight">
            {t('portal.name2')}
          </p>
        </div>
      </div>

      {/* ── 2. Navigation ────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto scrollbar-hide px-2 py-3">
        <SidebarNav />

        <div className={landmarkClassName}>
          {/* ── 3. Heritage landmark card (scrolls with the menu) ────── */}
          <div className="px-2 mt-4 mb-1">
            <p className="text-[9px] font-semibold text-white/25 uppercase tracking-widest px-1">
              Bangladesh Heritage
            </p>
          </div>
          <SidebarLandmark className="mx-0" />
        </div>
      </div>

      {/* ── 4. Bottom utilities ──────────────────────────────────── */}
      <div
        className="shrink-0 px-3 py-3 border-t border-white/[0.06] space-y-2.5"
      >
        {/* Language switcher */}
        <LanguageSwitcher className="w-full justify-center" />

        {/* Portal live status */}
        <div
          className="flex items-center gap-2 px-2 py-1.5 rounded-lg"
          style={{ background: 'rgba(255,255,255,0.03)' }}
        >
          <Activity className="w-3 h-3 text-bd-green shrink-0" aria-hidden="true" />
          <span className="text-[10px] font-semibold text-white/35 uppercase tracking-wider">
            {t('portal.status')}
          </span>
          <div className="flex items-center gap-1 ml-auto">
            <span
              className="w-1.5 h-1.5 rounded-full bg-bd-green"
              style={{ animation: 'pulse-dot 2s ease-in-out infinite' }}
              aria-hidden="true"
            />
            <span className="text-[10px] text-white/40">{t('portal.statusOnline')}</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
