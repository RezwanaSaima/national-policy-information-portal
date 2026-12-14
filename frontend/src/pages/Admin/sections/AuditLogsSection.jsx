import { useQuery } from '@tanstack/react-query'
import { ClipboardList, RefreshCw } from 'lucide-react'
import { SectionShell, EmptyState } from '../components/SectionShell'
import { adminFetch } from '@/lib/adminFetch'

const TH = ({ children }) => (
  <th className="px-3 py-2.5 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
    {children}
  </th>
)

const ACTION_COLORS = {
  'auth.login.success': 'text-green-400',
  'auth.login.failure': 'text-red-400',
  'admin.crawlers.list': 'text-blue-400',
}

function ActionBadge({ action }) {
  const color = ACTION_COLORS[action] ?? 'text-gray-400'
  return <span className={`font-mono text-[10px] ${color}`}>{action}</span>
}

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: false,
    })
  } catch {
    return iso
  }
}

export function AuditLogsSection() {
  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['audit-logs'],
    queryFn:  () => adminFetch('/api/v1/admin/audit-logs?limit=100').then((r) => r.json()),
    refetchInterval: 30_000,
  })

  const events = data?.events ?? []

  return (
    <SectionShell
      title="Audit Logs"
      description="Immutable log of all admin actions — logins, configuration changes, crawler triggers, and document deletions."
      stat={`${data?.total ?? 0} events`}
      action={
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="flex items-center gap-1.5 text-[10px] text-gray-500 hover:text-white transition-colors disabled:opacity-40"
        >
          <RefreshCw className={`h-3 w-3 ${isFetching ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      }
    >
      {error ? (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-xs text-red-400">
          Could not load audit logs. Make sure the gateway is running.
        </div>
      ) : (
        <div className="rounded-xl overflow-hidden border border-white/[0.07]">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-white/[0.04] border-b border-white/[0.07]">
                <TH>Time</TH>
                <TH>Actor</TH>
                <TH>Action</TH>
                <TH>Target</TH>
                <TH>IP</TH>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-white/[0.04]">
                    {[...Array(5)].map((__, j) => (
                      <td key={j} className="px-3 py-2.5">
                        <div className="h-3 rounded bg-white/[0.05] animate-pulse w-20" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : events.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <EmptyState
                      icon={ClipboardList}
                      title="No audit events yet"
                      body="Events are recorded on admin logins and configuration changes. Sign in or trigger an admin action to see entries here."
                    />
                  </td>
                </tr>
              ) : (
                events.map((ev) => (
                  <tr
                    key={ev.id}
                    className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-3 py-2.5 text-[10px] text-gray-500 whitespace-nowrap font-mono">
                      {formatTime(ev.timestamp)}
                    </td>
                    <td className="px-3 py-2.5 text-[10px] text-gray-300 font-medium">
                      {ev.actor}
                    </td>
                    <td className="px-3 py-2.5">
                      <ActionBadge action={ev.action} />
                    </td>
                    <td className="px-3 py-2.5 text-[10px] text-gray-500">
                      {ev.target}
                    </td>
                    <td className="px-3 py-2.5 text-[10px] text-gray-600 font-mono">
                      {ev.ip}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </SectionShell>
  )
}
