import { cn } from '@/lib/utils'

/**
 * Scrollable main content column.
 * Takes all remaining horizontal space between the sidebar and source panel.
 * Children scroll vertically; overflow-x is clipped.
 */
export function MainContent({ children, className }) {
  return (
    <main
      id="main-content"
      className={cn(
        'flex-1 overflow-y-auto overflow-x-hidden scrollbar-thin',
        className,
      )}
      tabIndex={-1}
    >
      {children}
    </main>
  )
}
