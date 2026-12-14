import { Link, useNavigate } from 'react-router-dom'
import { Routes, Route, Navigate } from 'react-router-dom'
import { ChevronLeft, Shield, LogOut } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { AdminSidebar }      from './components/AdminSidebar'
import { MinistriesSection } from './sections/MinistriesSection'
import { SourcesSection }    from './sections/SourcesSection'
import { DocumentsSection }  from './sections/DocumentsSection'
import { CrawlersSection }   from './sections/CrawlersSection'
import { IngestionSection }  from './sections/IngestionSection'
import { FailedJobsSection } from './sections/FailedJobsSection'
import { VersionsSection }   from './sections/VersionsSection'
import { HealthSection }     from './sections/HealthSection'
import { AuditLogsSection }  from './sections/AuditLogsSection'

export default function Admin() {
  const logout   = useAuthStore((s) => s.logout)
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[#07080f]">

      {/* ── Thin admin header ─────────────────────────────────── */}
      <header className="h-11 shrink-0 flex items-center justify-between px-4 border-b border-white/[0.06] bg-[#090d16]">
        <div className="flex items-center gap-2.5">
          <div className="w-5 h-5 rounded bg-bd-green/15 border border-bd-green/25 flex items-center justify-center">
            <Shield className="h-2.5 w-2.5 text-bd-green" />
          </div>
          <span className="text-xs font-semibold text-white">NPIP Admin</span>
          <span className="text-[9px] text-gray-700 border border-white/[0.07] rounded px-1.5 py-0.5 font-mono">
            v1
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-[10px] text-gray-600">
            <span className="w-1.5 h-1.5 rounded-full bg-bd-green animate-pulse" />
            System Online
          </div>
          <Link
            to="/"
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-white transition-colors"
          >
            <ChevronLeft className="h-3 w-3" />
            Back to Portal
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-400 transition-colors"
            title="Sign out"
          >
            <LogOut className="h-3 w-3" />
            Sign out
          </button>
        </div>
      </header>

      {/* ── Body ──────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">
        <AdminSidebar />

        <main className="flex-1 overflow-y-auto scrollbar-hide">
          <Routes>
            <Route index element={<Navigate to="ministries" replace />} />
            <Route path="ministries"  element={<MinistriesSection />} />
            <Route path="sources"     element={<SourcesSection />} />
            <Route path="documents"   element={<DocumentsSection />} />
            <Route path="crawlers"    element={<CrawlersSection />} />
            <Route path="ingestion"   element={<IngestionSection />} />
            <Route path="failed-jobs" element={<FailedJobsSection />} />
            <Route path="versions"    element={<VersionsSection />} />
            <Route path="health"      element={<HealthSection />} />
            <Route path="audit-logs"  element={<AuditLogsSection />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
