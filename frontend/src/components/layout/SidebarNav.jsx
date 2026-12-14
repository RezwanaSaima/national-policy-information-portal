import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { PRIMARY_NAV, SECONDARY_NAV } from './navItems'

/**
 * Navigation link — renders in both AppSidebar and MobileNavigation.
 * `compact` mode shows icon-only (for future collapsed sidebar).
 * `onNavigate` fires after a link is clicked (e.g. to close the mobile drawer).
 */
function NavItem({ to, icon: Icon, label, end = false, compact = false, onNavigate }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'group flex items-center gap-3 rounded-lg transition-all duration-150 no-tap',
          compact ? 'justify-center p-2.5' : 'px-3 py-2.5',
          isActive
            ? 'bg-bd-green text-white'
            : 'text-white/50 hover:text-white hover:bg-white/[0.07]'
        )
      }
      aria-label={compact ? label : undefined}
    >
      {({ isActive }) => (
        <>
          <Icon
            className={cn(
              'shrink-0 transition-colors',
              compact ? 'w-5 h-5' : 'w-4 h-4',
              isActive ? 'text-white' : 'text-white/40 group-hover:text-white'
            )}
            aria-hidden="true"
          />
          {!compact && (
            <span className="truncate text-sm leading-none">{label}</span>
          )}
        </>
      )}
    </NavLink>
  )
}

/**
 * Grouped navigation items for use inside AppSidebar and MobileNavigation.
 * Renders primary nav with a group label, then secondary nav below a divider.
 */
export function SidebarNav({ compact = false, onNavigate }) {
  const { t } = useTranslation()

  return (
    <nav
      className="flex flex-col gap-0.5"
      aria-label={t('nav.label')}
    >
      {/* Section label — hidden in compact mode */}
      {!compact && (
        <p className="px-3 mb-1 text-[10px] font-semibold text-white/25 uppercase tracking-widest select-none">
          {t('nav.label')}
        </p>
      )}

      {/* Primary navigation */}
      {PRIMARY_NAV.map((item) => (
        <NavItem
          key={item.to}
          to={item.to}
          icon={item.icon}
          label={t(item.labelKey)}
          end={item.end}
          compact={compact}
          onNavigate={onNavigate}
        />
      ))}

      {/* Divider */}
      <div className="my-1.5 border-t border-white/[0.06]" aria-hidden="true" />

      {/* Secondary / utility navigation */}
      {SECONDARY_NAV.map((item) => (
        <NavItem
          key={item.to}
          to={item.to}
          icon={item.icon}
          label={t(item.labelKey)}
          compact={compact}
          onNavigate={onNavigate}
        />
      ))}
    </nav>
  )
}
