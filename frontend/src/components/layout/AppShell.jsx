import { useUIStore } from '@/store/uiStore'
import { AppHeader }        from './AppHeader'
import { AppSidebar }       from './AppSidebar'
import { MainContent }      from './MainContent'
import { SourcePanel }      from './SourcePanel'
import { MobileNavigation } from './MobileNavigation'

/**
 * Root application shell — wraps every page.
 *
 * Layout (desktop):
 * ┌──────────────────────────────────────────────────────┐
 * │                   AppHeader (64px)                   │
 * ├──────────────┬─────────────────────────┬─────────────┤
 * │  AppSidebar  │     MainContent         │ SourcePanel │
 * │   (264px)    │     (flex-1, scroll)    │   (340px)   │
 * └──────────────┴─────────────────────────┴─────────────┘
 *
 * Mobile: sidebar hidden → MobileNavigation drawer.
 * SourcePanel: hidden below xl (340px, xl breakpoint).
 *
 * Props:
 *   children     — main content (scrollable area)
 *   sourcePanel  — JSX for right panel; omit/null to hide the panel
 */
export function AppShell({ children, sourcePanel = null }) {
  const { sidebarOpen, setSidebarOpen } = useUIStore()

  return (
    <div className="h-[100dvh] flex flex-col overflow-hidden bg-navy-950">

      {/* ── Top bar ─────────────────────────────────────────────── */}
      <AppHeader onMenuOpen={() => setSidebarOpen(true)} />

      {/* ── Body row ────────────────────────────────────────────── */}
      <div className="app-shell-body flex flex-1 overflow-hidden">

        {/* Desktop sidebar — hidden below md */}
        <AppSidebar className="hidden md:flex" />

        {/* Mobile navigation drawer — only rendered below md */}
        <MobileNavigation
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Scrollable main area */}
        <MainContent>
          {children}
        </MainContent>

        {/* Optional right information panel */}
        <SourcePanel>
          {sourcePanel}
        </SourcePanel>

      </div>
    </div>
  )
}
