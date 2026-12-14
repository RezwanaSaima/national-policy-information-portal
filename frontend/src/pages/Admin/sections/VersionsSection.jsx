import { GitBranch } from 'lucide-react'
import { SectionShell, EmptyState } from '../components/SectionShell'

const TH = ({ children }) => (
  <th className="px-3 py-2.5 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
    {children}
  </th>
)

export function VersionsSection() {
  // Versions are created when the crawler detects a content hash change.
  // The old Qdrant points are deleted and re-ingested with a new crawl timestamp.
  const versions = []

  return (
    <SectionShell
      title="Versions"
      description="Each time a crawler detects that a document has changed, a new version is recorded. This lets you track policy amendments over time."
      stat={`${versions.length} changes`}
    >
      <div className="rounded-xl overflow-hidden border border-white/[0.07]">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-white/[0.04] border-b border-white/[0.07]">
              <TH>Document</TH>
              <TH>Ministry</TH>
              <TH>Change</TH>
              <TH>Previous Hash</TH>
              <TH>Detected</TH>
            </tr>
          </thead>
          <tbody>
            {versions.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <EmptyState
                    icon={GitBranch}
                    title="No versions yet"
                    body="Version history is populated when the crawler re-visits a URL and detects a content change. Run crawlers to start tracking."
                  />
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </SectionShell>
  )
}
