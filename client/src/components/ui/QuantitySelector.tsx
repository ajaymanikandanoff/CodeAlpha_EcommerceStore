import { Minus, Plus } from 'lucide-react'

interface Props {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  size?: 'sm' | 'md'
}

export function QuantitySelector({ value, onChange, min = 1, max = 99, size = 'md' }: Props) {
  const dims = size === 'sm' ? 'h-8 w-8' : 'h-11 w-11'
  return (
    <div className="inline-flex items-center rounded-full border border-black/10 surface dark:border-white/15">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className={`${dims} grid place-items-center rounded-full transition hover:bg-black/5 disabled:opacity-30 dark:hover:bg-white/10`}
      >
        <Minus size={14} />
      </button>
      <span className={size === 'sm' ? 'w-7 text-center text-xs font-bold' : 'w-10 text-center text-sm font-bold'}>{value}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className={`${dims} grid place-items-center rounded-full transition hover:bg-black/5 disabled:opacity-30 dark:hover:bg-white/10`}
      >
        <Plus size={14} />
      </button>
    </div>
  )
}
