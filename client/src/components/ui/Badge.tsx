import { cn } from '@/lib/utils'

export function Badge({ children, tone = 'ink', className }: { children: React.ReactNode; tone?: 'ink' | 'gold' | 'green' | 'red' | 'blue'; className?: string }) {
  const tones = {
    ink: 'bg-ink-950 text-white dark:bg-white dark:text-ink-950',
    gold: 'bg-champagne-100 text-champagne-800 dark:bg-champagne-300/15 dark:text-champagne-200',
    green: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    red: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    blue: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  }
  return <span className={cn('inline-flex items-center rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em]', tones[tone], className)}>{children}</span>
}
