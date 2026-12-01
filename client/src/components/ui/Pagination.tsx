import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  page: number
  pages: number
  onChange: (page: number) => void
  className?: string
}

export function Pagination({ page, pages, onChange, className }: Props) {
  if (pages <= 1) return null
  const numbers: number[] = []
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) numbers.push(i)
  }

  return (
    <nav className={cn('flex items-center justify-center gap-2', className)} aria-label="Pagination">
      <button
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="grid h-10 w-10 place-items-center rounded-full border border-black/10 transition hover:border-champagne-400 disabled:opacity-30 dark:border-white/15"
      >
        <ChevronLeft size={16} />
      </button>
      {numbers.map((n, idx) => (
        <span key={n} className="flex items-center gap-2">
          {idx > 0 && n - numbers[idx - 1] > 1 && <span className="px-1 text-muted">…</span>}
          <button
            onClick={() => onChange(n)}
            className={cn(
              'h-10 min-w-10 rounded-full px-3 text-sm font-semibold transition',
              n === page ? 'bg-ink-950 text-white dark:bg-champagne-300 dark:text-ink-950' : 'hover:bg-black/5 dark:hover:bg-white/10',
            )}
          >
            {n}
          </button>
        </span>
      ))}
      <button
        aria-label="Next page"
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
        className="grid h-10 w-10 place-items-center rounded-full border border-black/10 transition hover:border-champagne-400 disabled:opacity-30 dark:border-white/15"
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  )
}
