import { cn } from '@/lib/utils'
import { GlassCard } from './GlassCard'

function StatCard({ label, value, icon, trend, className }) {
  return (
    <GlassCard className={cn('p-4', className)}>
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs text-gray-400 uppercase tracking-wider">{label}</p>
        {icon && (
          <div className="w-7 h-7 rounded-md bg-bd-green/10 flex items-center justify-center text-bd-green">
            {icon}
          </div>
        )}
      </div>
      <p className="text-2xl font-bold text-white">
        {typeof value === 'number' ? value.toLocaleString() : value}
      </p>
      {trend != null && (
        <p className={cn('text-xs mt-1', trend >= 0 ? 'text-bd-green' : 'text-bd-red')}>
          {trend >= 0 ? '+' : ''}{trend}% this week
        </p>
      )}
    </GlassCard>
  )
}

export { StatCard }
