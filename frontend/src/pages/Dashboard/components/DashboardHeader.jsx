import { useTranslation } from 'react-i18next'
import { Moon, Sun } from 'lucide-react'
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher'
import { MobileNav } from '@/components/common/MobileNav'
import { useUIStore } from '@/store'
import governmentSeal from '@/assets/brand/government-seal.jpg'
import heroBanner    from '@/assets/brand/hero-banner.jpg'

// ── Official Government Emblem (Bangladesh National Emblem) ──────────────────
function GovernmentEmblem({ size = 56 }) {
  return (
    <img
      src={governmentSeal}
      alt="National Emblem of Bangladesh"
      width={size}
      height={size}
      className="rounded-full object-cover"
      style={{ width: size, height: size, border: '1.5px solid rgba(200,168,75,0.5)' }}
    />
  )
}

// ── Main Header ──────────────────────────────────────────────────────────────
export function DashboardHeader() {
  const { t } = useTranslation()
  const { darkMode, toggleDarkMode } = useUIStore()

  return (
    <header className="dashboard-header relative shrink-0 overflow-hidden border-b border-white/10">

      {/* ── Background: flag + Jatiya Sangsad Bhaban photograph ── */}
      <img
        src={heroBanner}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* ── Left vignette — makes text readable ── */}
      <div className="absolute inset-0" style={{
        background: 'linear-gradient(to right, rgba(4,10,22,0.96) 0%, rgba(4,10,22,0.82) 28%, rgba(4,10,22,0.45) 55%, rgba(4,10,22,0.10) 75%, transparent 100%)',
      }} />

      {/* ── Content ── */}
      <div className="relative z-10 h-full flex flex-col px-5 py-3">

        {/* Top bar */}
        <div className="flex items-center justify-between">
          <MobileNav />
          <div className="flex items-center gap-2 ml-auto">
            <LanguageSwitcher />

            {/* Dark mode toggle */}
            <button
              onClick={toggleDarkMode}
              className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/[0.10] flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/[0.12] transition-colors"
              aria-label={darkMode ? t('common.lightMode') : t('common.darkMode')}
            >
              {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

          </div>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Government identity */}
        <div className="flex items-end gap-4 pb-5">
          <div className="shrink-0 drop-shadow-lg">
            <GovernmentEmblem size={60} />
          </div>

          <div>
            <p className="text-[10px] font-bold tracking-[0.18em] uppercase mb-1.5"
              style={{ color: '#4ade80', textShadow: '0 0 12px rgba(74,222,128,0.4)' }}>
              {t('portal.government')}
            </p>
            <h1 className="font-extrabold text-white leading-[1.08] tracking-tight"
              style={{ fontSize: '30px', textShadow: '0 2px 20px rgba(0,0,0,0.6)' }}>
              {t('portal.name1')}
            </h1>
            <h1 className="font-extrabold leading-[1.08] tracking-tight"
              style={{ fontSize: '30px', color: '#86efac', textShadow: '0 0 30px rgba(134,239,172,0.3)' }}>
              {t('portal.name2')}
            </h1>
            <p className="text-[12px] text-gray-400 mt-2 max-w-[26em] leading-relaxed">
              {t('portal.subtitle')}
            </p>
          </div>
        </div>

      </div>
    </header>
  )
}
