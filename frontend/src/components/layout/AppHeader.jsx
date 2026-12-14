import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Menu, Bell, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher'

/**
 * Page-title lookup — maps route path → i18n key.
 * Checked with startsWith so `/admin/*` sub-routes resolve correctly.
 */
const PAGE_TITLE_MAP = [
  { match: '/admin',      key: 'nav.admin'      },
  { match: '/search',     key: 'nav.search'     },
  { match: '/voice',      key: 'nav.voice'      },
  { match: '/ministries', key: 'nav.ministries' },
  { match: '/documents',  key: 'nav.documents'  },
  { match: '/acts',       key: 'nav.acts'       },
  { match: '/circulars',  key: 'nav.circulars'  },
  { match: '/gazettes',   key: 'nav.gazettes'   },
  { match: '/bookmarks',  key: 'nav.bookmarks'  },
  { match: '/history',    key: 'nav.history'    },
  { match: '/help',       key: 'nav.help'       },
  { match: '/',           key: 'nav.dashboard'  },
]

function resolvePageTitle(pathname, t) {
  const entry = PAGE_TITLE_MAP.find((m) => pathname.startsWith(m.match))
  return entry ? t(entry.key) : t('portal.title')
}

/**
 * Application header — 64px tall, spans the full viewport width above the
 * sidebar + content + source-panel row.
 *
 * Left:   hamburger (mobile) + NPIP wordmark
 * Centre: current page title with breadcrumb chevron
 * Right:  language switcher + notifications placeholder
 */
export function AppHeader({ onMenuOpen, className }) {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const pageTitle = resolvePageTitle(pathname, t)

  return (
    <header
      className={cn(
        'h-16 landscape:h-12 shrink-0 flex items-center gap-4 px-4 md:px-6',
        'bg-navy-950 border-b border-white/[0.06]',
        'z-sticky',
        className,
      )}
      role="banner"
    >
      {/* ── Left ─────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 min-w-0">
        {/* Hamburger — mobile only */}
        <button
          type="button"
          onClick={onMenuOpen}
          className={cn(
            'md:hidden flex items-center justify-center w-8 h-8 rounded-lg',
            'bg-white/[0.05] border border-white/10',
            'text-white/60 hover:text-white hover:bg-white/[0.09] transition-colors',
          )}
          aria-label={t('nav.openMenu')}
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* NPIP wordmark — hidden on md+ because AppSidebar shows the brand */}
        <div className="md:hidden">
          <span
            className="text-xs font-extrabold tracking-[0.1em] uppercase"
            style={{ color: '#006A4E' }}
          >
            NPIP
          </span>
        </div>

        {/* Breadcrumb: portal → current page */}
        <div className="hidden md:flex items-center gap-1.5 text-white/40 text-sm min-w-0">
          <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-white/25">
            {t('brand.acronym')}
          </span>
          <ChevronRight className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span className="font-semibold text-white/70 truncate">
            {pageTitle}
          </span>
        </div>
      </div>

      {/* ── Centre spacer ─────────────────────────────────────────── */}
      <div className="flex-1" />

      {/* ── Right controls ────────────────────────────────────────── */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Language toggle — desktop shows full switcher, mobile shows compact */}
        <LanguageSwitcher />

        {/* Notifications — placeholder */}
        <button
          type="button"
          className={cn(
            'relative flex items-center justify-center w-8 h-8 rounded-lg',
            'text-white/50 hover:text-white hover:bg-white/[0.07]',
            'transition-colors duration-150',
          )}
          aria-label={t('common.notifications')}
        >
          <Bell className="w-4 h-4" />
          {/* Unread dot — placeholder */}
          <span
            className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-bd-red"
            aria-hidden="true"
          />
        </button>

        {/* User avatar / login placeholder */}
        <button
          type="button"
          className={cn(
            'w-8 h-8 rounded-full flex items-center justify-center shrink-0',
            'text-[11px] font-bold text-white transition-opacity hover:opacity-80',
          )}
          style={{ background: 'linear-gradient(135deg, #006A4E 0%, #004D38 100%)' }}
          aria-label={t('common.login')}
          title={t('common.guest')}
        >
          {t('common.guest').charAt(0).toUpperCase()}
        </button>
      </div>
    </header>
  )
}
