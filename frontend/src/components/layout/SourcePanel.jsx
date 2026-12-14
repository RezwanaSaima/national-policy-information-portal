import { cn } from '@/lib/utils'

/**
 * Optional right information panel — 340px wide on xl+ screens.
 * Hidden on tablet and mobile (content becomes expandable sheet if needed).
 *
 * Used by:
 *   Dashboard  → RecentDocuments + PortalOverview
 *   Search     → Citation sources after Q&A
 *
 * Pass `null` as children to hide the panel entirely.
 */
export function SourcePanel({ children, className }) {
  if (!children) return null

  return (
    <aside
      aria-label="Information panel"
      className={cn(
        'hidden xl:flex w-[340px] shrink-0 flex-col',
        'border-l border-white/[0.06]',
        'bg-navy-950/60 overflow-y-auto scrollbar-thin',
        className,
      )}
    >
      {children}
    </aside>
  )
}
