import * as ToastPrimitive from '@radix-ui/react-toast'
import { cva } from 'class-variance-authority'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

const ToastProvider = ToastPrimitive.Provider

function ToastViewport({ className, ...props }) {
  return (
    <ToastPrimitive.Viewport
      className={cn(
        'fixed bottom-4 right-4 z-[100] flex max-h-screen w-full max-w-sm flex-col gap-2',
        className
      )}
      {...props}
    />
  )
}

const toastVariants = cva(
  'group pointer-events-auto relative flex w-full items-center justify-between overflow-hidden rounded-xl border p-4 shadow-lg transition-all',
  {
    variants: {
      variant: {
        default:     'bg-navy-900 border-white/10 text-white',
        success:     'bg-bd-green/10 border-bd-green/30 text-white',
        destructive: 'bg-bd-red/10 border-bd-red/30 text-white',
      },
    },
    defaultVariants: { variant: 'default' },
  }
)

function Toast({ className, variant, ...props }) {
  return (
    <ToastPrimitive.Root
      className={cn(toastVariants({ variant }), className)}
      {...props}
    />
  )
}

function ToastAction({ className, ...props }) {
  return (
    <ToastPrimitive.Action
      className={cn('shrink-0 text-sm font-medium text-bd-green hover:underline', className)}
      {...props}
    />
  )
}

function ToastClose({ className, ...props }) {
  return (
    <ToastPrimitive.Close
      className={cn(
        'absolute right-2 top-2 rounded-md opacity-70 text-white hover:opacity-100 transition-opacity',
        className
      )}
      {...props}
    >
      <X className="h-3 w-3" />
    </ToastPrimitive.Close>
  )
}

function ToastTitle({ className, ...props }) {
  return (
    <ToastPrimitive.Title
      className={cn('text-sm font-semibold', className)}
      {...props}
    />
  )
}

function ToastDescription({ className, ...props }) {
  return (
    <ToastPrimitive.Description
      className={cn('text-xs text-gray-400', className)}
      {...props}
    />
  )
}

export {
  ToastProvider, ToastViewport,
  Toast, ToastAction, ToastClose, ToastTitle, ToastDescription,
  toastVariants,
}
