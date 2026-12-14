import { Routes, Route, Navigate } from 'react-router-dom'
import { Providers }         from '@/providers'
import Dashboard             from '@/pages/Dashboard'
import SearchChat            from '@/pages/SearchChat'
import MinistriesExplorer    from '@/pages/Ministries'
import MinistryDetail        from '@/pages/Ministries/Detail'
import DocumentsPage         from '@/pages/Documents'
import VoicePage            from '@/pages/Voice'
import Admin                 from '@/pages/Admin'
import AdminLogin            from '@/pages/Admin/Login'
import Placeholder           from '@/pages/Placeholder'
import { useAuthStore }      from '@/store/useAuthStore'

function RequireAdmin({ children }) {
  const token = useAuthStore((s) => s.token)
  if (!token) return <Navigate to="/admin/login" replace />
  return children
}

export default function App() {
  return (
    <Providers>
      <Routes>
        {/* ── Main portal pages ──────────────────────────── */}
        <Route path="/"           element={<Dashboard />} />

        {/* Placeholder routes — replaced as phases complete */}
        <Route path="/search"     element={<SearchChat />} />
        <Route path="/voice"      element={<VoicePage />} />
        <Route path="/ministries"     element={<MinistriesExplorer />} />
        <Route path="/ministries/:id" element={<MinistryDetail />} />
        <Route path="/documents"  element={<DocumentsPage />} />
        <Route path="/acts"       element={<Placeholder />} />
        <Route path="/circulars"  element={<Placeholder />} />
        <Route path="/gazettes"   element={<Placeholder />} />
        <Route path="/bookmarks"  element={<Placeholder />} />
        <Route path="/history"    element={<Placeholder />} />
        <Route path="/help"       element={<Placeholder />} />

        {/* ── Admin panel ────────────────────────────────── */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin/*"
          element={
            <RequireAdmin>
              <Admin />
            </RequireAdmin>
          }
        />
      </Routes>
    </Providers>
  )
}
