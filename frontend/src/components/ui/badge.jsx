import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default:     'border-transparent bg-bd-green text-white',
        secondary:   'border-transparent bg-navy-800 text-gray-300',
        destructive: 'border-transparent bg-bd-red text-white',
        outline:     'border-white/20 text-gray-300',
        green:       'border-bd-green/30 bg-bd-green/10 text-bd-green',
        red:         'border-bd-red/30 bg-bd-red/10 text-bd-red',
      },
    },
    defaultVariants: { variant: 'default' },
  }
)

function Badge({ className, variant, ...props }) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
