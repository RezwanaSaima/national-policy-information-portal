import { Drawer as DrawerPrimitive } from 'vaul'
import { cn } from '@/lib/utils'

function Drawer({ shouldScaleBackground = true, ...props }) {
  return <DrawerPrimitive.Root shouldScaleBackground={shouldScaleBackground} {...props} />
}

const DrawerTrigger = DrawerPrimitive.Trigger
const DrawerPortal  = DrawerPrimitive.Portal
const DrawerClose   = DrawerPrimitive.Close

function DrawerOverlay({ className, ...props }) {
  return (
    <DrawerPrimitive.Overlay
      className={cn('fixed inset-0 z-50 bg-black/70 backdrop-blur-sm', className)}
      {...props}
    />
  )
}

function DrawerContent({ className, children, ...props }) {
  return (
    <DrawerPortal>
      <DrawerOverlay />
      <DrawerPrimitive.Content
        className={cn(
          'fixed inset-x-0 bottom-0 z-50 flex h-auto flex-col',
          'rounded-t-xl border-t border-white/10 bg-navy-900',
          className
        )}
        {...props}
      >
        <div className="mx-auto mt-4 h-1 w-12 rounded-full bg-white/20" />
        <div className="p-6">{children}</div>
      </DrawerPrimitive.Content>
    </DrawerPortal>
  )
}

function DrawerHeader({ className, ...props }) {
  return <div className={cn('flex flex-col space-y-1.5 mb-4', className)} {...props} />
}

function DrawerTitle({ className, ...props }) {
  return (
    <DrawerPrimitive.Title
      className={cn('text-lg font-semibold text-white', className)}
      {...props}
    />
  )
}

function DrawerDescription({ className, ...props }) {
  return (
    <DrawerPrimitive.Description
      className={cn('text-sm text-gray-400', className)}
      {...props}
    />
  )
}

export {
  Drawer, DrawerTrigger, DrawerPortal, DrawerClose,
  DrawerOverlay, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription,
}
