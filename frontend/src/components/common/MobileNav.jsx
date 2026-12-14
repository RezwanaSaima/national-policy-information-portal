import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Menu, X, LayoutDashboard, Search, FileText, Scale, ScrollText, Settings, HelpCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/',          icon: LayoutDashboard, labelKey: 'nav.dashboard', end: true },
  { to: '/search',    icon: Search,          labelKey: 'nav.search' },
  { to: '/documents', icon: FileText,        labelKey: 'nav.documents' },
  { to: '/acts',      icon: Scale,           labelKey: 'nav.acts' },
  { to: '/circulars', icon: ScrollText,      labelKey: 'nav.circulars' },
  { to: '/help',      icon: HelpCircle,      labelKey: 'nav.help' },
  { to: '/admin',     icon: Settings,        labelKey: 'nav.admin' },
]

function DrawerNavItem({ to, icon: Icon, label, end, onClose }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClose}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-all',
          isActive
            ? 'bg-bd-green text-white'
            : 'text-gray-300 hover:text-white hover:bg-white/[0.08]'
        )
      }
    >
      <Icon className="h-5 w-5 shrink-0" />
      <span>{label}</span>
    </NavLink>
  )
}

export function MobileNav() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Hamburger button — only visible on mobile */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="md:hidden flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:text-white transition-colors"
        aria-label={t('nav.openMenu')}
        aria-expanded={open}
        aria-controls="mobile-nav-drawer"
      >
        <Menu className="h-4 w-4" />
      </button>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Drawer */}
      <aside
        id="mobile-nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={t('nav.label')}
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-72 bg-navy-900 border-r border-white/10',
          'transform transition-transform duration-300 ease-in-out md:hidden',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07]">
          <div>
            <p className="text-xs font-bold text-white tracking-wider">{t('brand.acronym')}</p>
            <p className="text-[10px] text-gray-500">{t('brand.tagline')}</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label={t('nav.closeMenu')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="px-3 py-4 space-y-1" aria-label={t('nav.label')}>
          {navItems.map((item) => (
            <DrawerNavItem
              key={item.to}
              to={item.to}
              icon={item.icon}
              label={t(item.labelKey)}
              end={item.end}
              onClose={() => setOpen(false)}
            />
          ))}
        </nav>
      </aside>
    </>
  )
}
