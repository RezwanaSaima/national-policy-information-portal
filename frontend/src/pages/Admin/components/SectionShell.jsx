export function SectionShell({ title, description, stat, action, children }) {
  return (
    <div className="p-6 space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-white">{title}</h2>
          {description && (
            <p className="mt-0.5 text-xs text-gray-500 max-w-xl">{description}</p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {stat && (
            <span className="text-[10px] text-gray-500 bg-white/[0.04] border border-white/[0.07] px-2 py-1 rounded-md">
              {stat}
            </span>
          )}
          {action}
        </div>
      </div>
      {children}
    </div>
  )
}

// Consistent empty-state used by sections with no data yet
export function EmptyState({ icon: Icon, title, body }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {Icon && <Icon className="h-8 w-8 text-gray-700 mb-3" />}
      <p className="text-sm font-medium text-gray-400">{title}</p>
      {body && <p className="mt-1 text-xs text-gray-600 max-w-xs">{body}</p>}
    </div>
  )
}

// Pill badge used across all sections
export function StatusBadge({ status }) {
  const variants = {
    ok:          'bg-green-500/15  text-green-400  border-green-500/25',
    green:       'bg-green-500/15  text-green-400  border-green-500/25',
    configured:  'bg-blue-500/15   text-blue-400   border-blue-500/25',
    active:      'bg-green-500/15  text-green-400  border-green-500/25',
    degraded:    'bg-yellow-500/15 text-yellow-400 border-yellow-500/25',
    yellow:      'bg-yellow-500/15 text-yellow-400 border-yellow-500/25',
    down:        'bg-red-500/15    text-red-400    border-red-500/25',
    red:         'bg-red-500/15    text-red-400    border-red-500/25',
    none:        'bg-gray-500/10   text-gray-500   border-gray-500/20',
    pending:     'bg-gray-500/10   text-gray-500   border-gray-500/20',
  }
  const cls = variants[status?.toLowerCase()] ?? variants.none
  return (
    <span className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-medium capitalize ${cls}`}>
      {status ?? '—'}
    </span>
  )
}
