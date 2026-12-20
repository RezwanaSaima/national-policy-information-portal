import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { AppSidebar, MainContent, SourcePanel } from '@/components/layout'
import { DashboardHeader }   from './components/DashboardHeader'
import { SearchSection }     from './components/SearchSection'
import { QAPanel }           from './components/QAPanel'
import { PopularQuestions }  from './components/PopularQuestions'
import { MinistriesSection } from './components/MinistriesSection'
import { CategorySection }   from './components/CategorySection'
import { BangladeshMap }     from './components/BangladeshMap'
import { TrustSection }      from './components/TrustSection'
import { RecentDocuments }   from './components/RecentDocuments'
import { PortalOverview }    from './components/PortalOverview'
import { DashboardFooter }   from './components/DashboardFooter'
import { SidebarLandmark }   from '@/components/landmarks'
import { useSearch }         from '@/hooks/useSearch'
import { useUIStore }        from '@/store'

export default function Dashboard() {
  const { language } = useUIStore()
  const [currentQuery, setCurrentQuery] = useState('')

  const { mutate, data, isPending, error, reset } = useSearch()

  const handleSearch = (q) => {
    setCurrentQuery(q)
    mutate({ q, language, limit: 5 })
  }

  const handleNewSearch = () => {
    reset()
    setCurrentQuery('')
  }

  const showQA = !!data || isPending || !!error

  return (
    {/* The whole page scrolls so the hero moves out of the way; side panels stick */}
    <div className="h-[100dvh] overflow-y-auto overflow-x-hidden bg-navy-950">

      {/* Full-bleed government header — Parliament SVG + flag + branding + controls.
          DashboardHeader already contains MobileNav (hamburger + drawer) for mobile. */}
      <DashboardHeader />

      {/* Body row: sidebar | main content | right panel */}
      <div className="app-shell-body flex items-start">

        {/* Desktop sidebar — hidden below md breakpoint */}
        {/* On xl+ the heritage card sits in the right panel, where it has room */}
        <AppSidebar className="hidden md:flex sticky top-0 h-[100dvh]" landmarkClassName="xl:hidden" />

        <MainContent className="min-w-0 min-h-[100dvh] overflow-x-clip overflow-y-visible">
          {/* Search bar — always visible at the top of main content */}
          <div className="px-4 lg:px-6 pt-5 pb-3">
            <SearchSection onSearch={handleSearch} isLoading={isPending} />
          </div>

          {/* Animated toggle: Q&A results view ↔ browse/discovery view */}
          <AnimatePresence mode="wait">
            {showQA ? (
              <motion.div
                key="qa"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="px-4 lg:px-6 py-6"
              >
                <QAPanel
                  question={currentQuery}
                  data={data}
                  isLoading={isPending}
                  error={error?.message}
                  onNewSearch={handleNewSearch}
                />
              </motion.div>
            ) : (
              <motion.div
                key="browse"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="px-4 lg:px-6 space-y-10 landscape:space-y-7 pt-5 landscape:pt-3 pb-4"
              >
                <PopularQuestions onSearch={handleSearch} />
                <MinistriesSection />
                <CategorySection />
                <BangladeshMap />
                <TrustSection />
              </motion.div>
            )}
          </AnimatePresence>

          <DashboardFooter />
        </MainContent>

        <SourcePanel className="sticky top-0 h-[100dvh]">
          <div className="shrink-0 pt-3">
            <p className="px-2 mb-2 text-[9px] font-semibold text-white/40 uppercase tracking-widest">
              Bangladesh Heritage
            </p>
            <SidebarLandmark heightDesktop={210} />
          </div>
          <RecentDocuments />
          <PortalOverview />
        </SourcePanel>

      </div>
    </div>
  )
}
