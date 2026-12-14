import { cn } from '@/lib/utils'

function GlassCard({ className, children, onClick, ...props }) {
  return (
    <div
      className={cn(
        'rounded-xl bg-white/5 backdrop-blur-md border border-white/10 shadow-xl',
        onClick && 'cursor-pointer hover:bg-white/[0.08] transition-colors',
        className
      )}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  )
}

export { GlassCard }
