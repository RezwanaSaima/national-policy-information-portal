import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { SidebarLandmark } from '@/components/landmarks'
import {
  LayoutDashboard, Search, FileText, Scale, ScrollText,
  Newspaper, Building2, Bookmark, History, HelpCircle, Activity, Settings,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/',           icon: LayoutDashboard, labelKey: 'nav.dashboard',   end: true },
  { to: '/search',     icon: Search,          labelKey: 'nav.search' },
  { to: '/ministries', icon: Building2,       labelKey: 'nav.ministries' },
  { to: '/documents',  icon: FileText,        labelKey: 'nav.documents' },
  { to: '/acts',       icon: Scale,           labelKey: 'nav.acts' },
  { to: '/circulars',  icon: ScrollText,      labelKey: 'nav.circulars' },
  { to: '/gazettes',   icon: Newspaper,       labelKey: 'nav.gazettes' },
  { to: '/bookmarks',  icon: Bookmark,        labelKey: 'nav.bookmarks' },
  { to: '/history',    icon: History,         labelKey: 'nav.history' },
]

const bottomItems = [
  { to: '/help',  icon: HelpCircle, labelKey: 'nav.help' },
  { to: '/admin', icon: Settings,   labelKey: 'nav.admin' },
]

function NavItem({ to, icon: Icon, label, end = false }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 group',
          isActive
            ? 'bg-bd-green text-white shadow-lg shadow-bd-green/20'
            : 'text-gray-400 hover:text-white hover:bg-white/[0.06]'
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon className={cn('h-4 w-4 shrink-0 transition-colors', isActive ? 'text-white' : 'text-gray-500 group-hover:text-white')} />
          <span className="truncate">{label}</span>
        </>
      )}
    </NavLink>
  )
}

export function Sidebar() {
  const { t } = useTranslation()

  return (
    <aside className="w-[210px] shrink-0 flex flex-col bg-navy-900/60 border-r border-white/[0.07]">
      {/* Logo area */}
      <div className="px-4 py-3 border-b border-white/[0.07]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-bd-green flex items-center justify-center text-white text-[10px] font-bold shrink-0">
            BD
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold text-white leading-tight tracking-wider">{t('brand.acronym')}</p>
            <p className="text-[9px] text-gray-500 leading-tight truncate">{t('brand.tagline')}</p>
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto scrollbar-hide" aria-label={t('nav.label')}>
        <p className="px-3 mb-2 text-[10px] font-semibold text-gray-600 uppercase tracking-widest" aria-hidden="true">
          {t('nav.label')}
        </p>
        {navItems.map((item) => (
          <NavItem
            key={item.to}
            to={item.to}
            icon={item.icon}
            label={t(item.labelKey)}
            end={item.end}
          />
        ))}
      </nav>

      {/* ── Heritage landmark card ──────────────────────────── */}
      <SidebarLandmark />

      {/* Bottom items */}
      <div className="px-2 py-2 border-t border-white/[0.07] space-y-0.5">
        {bottomItems.map((item) => (
          <NavItem
            key={item.to}
            to={item.to}
            icon={item.icon}
            label={t(item.labelKey)}
          />
        ))}

        {/* Portal status */}
        <div className="mx-1 mt-2 rounded-lg bg-white/[0.03] border border-white/[0.06] px-3 py-2">
          <div className="flex items-center gap-2 mb-1">
            <Activity className="h-3 w-3 text-bd-green" />
            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{t('portal.status')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-bd-green animate-pulse" />
            <span className="text-[11px] text-gray-400">{t('portal.statusOnline')}</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
