import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AppShell, PageContainer } from '@/components/layout'
import { Construction } from 'lucide-react'

/**
 * Temporary placeholder for routes that are defined in the nav but
 * do not yet have their own page implementation.
 * Replace with the real page component as each phase is built.
 */
export default function Placeholder() {
  const { pathname } = useLocation()
  const { t } = useTranslation()

  const section = pathname.replace('/', '') || 'dashboard'

  return (
    <AppShell>
      <PageContainer className="py-16">
        <div className="flex flex-col items-center justify-center text-center gap-4 min-h-[40vh]">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(0,106,78,0.12)', border: '1px solid rgba(0,106,78,0.25)' }}
          >
            <Construction className="w-8 h-8 text-bd-green" aria-hidden="true" />
          </div>
          <h1 className="text-h3 font-bold text-white capitalize">
            {section.replace(/-/g, ' ')}
          </h1>
          <p className="text-body text-white/50 max-w-reading">
            This section is being developed and will be available in a future phase.
          </p>
          <div
            className="px-3 py-1 rounded-full text-caption font-semibold"
            style={{
              background: 'rgba(200,168,75,0.12)',
              border: '1px solid rgba(200,168,75,0.25)',
              color: '#C8A84B',
            }}
          >
            Coming soon
          </div>
        </div>
      </PageContainer>
    </AppShell>
  )
}
