import { cn } from '@/lib/utils'
import { cva } from 'class-variance-authority'

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary/10 text-primary',
        secondary: 'border-transparent bg-secondary text-secondary-foreground',
        destructive: 'border-transparent bg-destructive/10 text-destructive',
        outline: 'text-foreground border-border',
        /* Softer, muted diagnosis badges */
        adhd: 'border-violet-200/80 bg-violet-50 text-violet-700',
        asd: 'border-sky-200/80 bg-sky-50 text-sky-700',
        dyslexia: 'border-teal-200/80 bg-teal-50 text-teal-700',
        anxiety: 'border-amber-200/80 bg-amber-50/80 text-amber-700',
        gifted: 'border-yellow-200/80 bg-yellow-50 text-yellow-700',
        selective_mutism: 'border-rose-200/80 bg-rose-50 text-rose-700',
        /* Softer engagement badges */
        engagement_high: 'border-emerald-200/80 bg-emerald-50 text-emerald-700',
        engagement_medium: 'border-amber-200/80 bg-amber-50 text-amber-700',
        engagement_low: 'border-orange-200/80 bg-orange-50 text-orange-700',
        engagement_concern: 'border-rose-200/80 bg-rose-50 text-rose-700',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export function Badge({ className, variant, ...props }) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export function DiagnosisBadge({ diagnosis }) {
  const variantMap = {
    ADHD: 'adhd',
    ASD: 'asd',
    Dyslexia: 'dyslexia',
    Anxiety: 'anxiety',
    Gifted: 'gifted',
    'Selective Mutism': 'selective_mutism',
  }
  return <Badge variant={variantMap[diagnosis] || 'secondary'}>{diagnosis}</Badge>
}

export function EngagementBadge({ level }) {
  const labels = { high: 'High', medium: 'Medium', low: 'Low', concern: 'Concern' }
  return <Badge variant={`engagement_${level}`}>{labels[level] || level}</Badge>
}
