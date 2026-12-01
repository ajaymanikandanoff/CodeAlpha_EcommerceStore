import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Rating({ value, count, size = 13, className }: { value?: number; count?: number; size?: number; className?: string }) {
  const rating = Number(value || 0)
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <span className="flex gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            size={size}
            className={i < Math.round(rating) ? 'fill-champagne-400 text-champagne-400' : 'text-ink-300 dark:text-ink-700'}
          />
        ))}
      </span>
      {typeof count === 'number' && <span className="text-xs text-muted">({count})</span>}
    </span>
  )
}
