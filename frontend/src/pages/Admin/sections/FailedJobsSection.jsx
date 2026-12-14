import { XCircle } from 'lucide-react'
import { SectionShell, EmptyState } from '../components/SectionShell'

const TH = ({ children }) => (
  <th className="px-3 py-2.5 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
    {children}
  </th>
)

export function FailedJobsSection() {
  // Failed jobs come from the SQLite crawl_state.db (status = 'failed').
  // Until the crawler runs, this will always be empty.
  const jobs = []

  return (
    <SectionShell
      title="Failed Jobs"
      description="Crawl and ingestion jobs that encountered errors. Re-run the crawler after fixing the underlying issue."
      stat={`${jobs.length} failures`}
    >
      <div className="rounded-xl overflow-hidden border border-white/[0.07]">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-white/[0.04] border-b border-white/[0.07]">
              <TH>URL</TH>
              <TH>Ministry</TH>
              <TH>Error</TH>
              <TH>Time</TH>
            </tr>
          </thead>
          <tbody>
            {jobs.length === 0 ? (
              <tr>
                <td colSpan={4}>
                  <EmptyState
                    icon={XCircle}
                    title="No failed jobs"
                    body="Failed crawl URLs will appear here so you can investigate and retry them."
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
