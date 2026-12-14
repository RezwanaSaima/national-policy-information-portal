import { cn } from '@/lib/utils'

/**
 * Content width constraint with responsive horizontal padding.
 * Wrap page-level content in this so all pages share consistent margins.
 *
 * Desktop:  max-w-content (1200px), px-8 (32px each side)
 * Tablet:   px-6 (24px)
 * Mobile:   px-4 (16px)
 */
export function PageContainer({ children, className, maxWidth = 'max-w-content' }) {
  return (
    <div
      className={cn(
        'w-full mx-auto',
        maxWidth,
        'px-4 sm:px-6 lg:px-8',
        className,
      )}
    >
      {children}
    </div>
  )
}
