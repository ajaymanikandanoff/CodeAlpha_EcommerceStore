import { Star } from 'lucide-react'
import type { Category } from '@/types'
import { cn } from '@/lib/utils'

export interface FilterState {
  category: string
  minPrice: string
  maxPrice: string
  rating: string
  inStock: boolean
}

interface Props {
  categories: Category[]
  filters: FilterState
  onChange: (next: FilterState) => void
  onClear: () => void
  className?: string
}

export function FilterPanel({ categories, filters, onChange, onClear, className }: Props) {
  const set = (patch: Partial<FilterState>) => onChange({ ...filters, ...patch })

  return (
    <aside className={cn('space-y-8', className)}>
      <div className="flex items-center justify-between">
        <h3 className="font-display text-xl">Refine</h3>
        <button onClick={onClear} className="text-[11px] font-bold uppercase tracking-wider text-champagne-600 hover:underline dark:text-champagne-300">
          Clear all
        </button>
      </div>

      <div>
        <p className="label">Category</p>
        <div className="space-y-2.5">
          <button
            onClick={() => set({ category: '' })}
            className={cn('flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition', !filters.category ? 'surface-muted font-bold' : 'hover:surface-muted')}
          >
            All collections
          </button>
          {categories.map((category) => (
            <button
              key={category._id}
              onClick={() => set({ category: category.slug })}
              className={cn('flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition', filters.category === category.slug ? 'surface-muted font-bold' : 'hover:surface-muted')}
            >
              {category.name}
              {category.productCount !== undefined && <span className="text-xs text-muted">{category.productCount}</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="divider" />

      <div>
        <p className="label">Price range</p>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min"
            value={filters.minPrice}
            onChange={(e) => set({ minPrice: e.target.value })}
            className="input !px-3 !py-2"
            aria-label="Minimum price"
          />
          <span className="text-muted">—</span>
          <input
            type="number"
            min={0}
            placeholder="Max"
            value={filters.maxPrice}
            onChange={(e) => set({ maxPrice: e.target.value })}
            className="input !px-3 !py-2"
            aria-label="Maximum price"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {[[0, 100], [100, 300], [300, 700]].map(([min, max]) => (
            <button
              key={min}
              onClick={() => set({ minPrice: String(min), maxPrice: String(max) })}
              className="rounded-full border border-black/10 px-3 py-1.5 text-[11px] transition hover:border-champagne-400 dark:border-white/15"
            >
              ${min}–${max}
            </button>
          ))}
        </div>
      </div>

      <div className="divider" />

      <div>
        <p className="label">Minimum rating</p>
        <div className="space-y-1">
          {[4, 3].map((rating) => (
            <button key={rating} onClick={() => set({ rating: filters.rating === String(rating) ? '' : String(rating) })} className="flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left transition hover:surface-muted">
              <span className={cn('grid h-4 w-4 place-items-center rounded-full border', filters.rating === String(rating) ? 'border-champagne-500 bg-champagne-500' : 'border-black/20 dark:border-white/20')}>
                {filters.rating === String(rating) && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
              </span>
              {Array.from({ length: rating }).map((_, i) => <Star key={i} size={13} className="fill-champagne-400 text-champagne-400" />)}
              <span className="text-xs text-muted">& up</span>
            </button>
          ))}
        </div>
      </div>

      <div className="divider" />

      <label className="flex cursor-pointer items-center justify-between text-sm">
        In stock only
        <button
          type="button"
          role="switch"
          aria-checked={filters.inStock}
          onClick={() => set({ inStock: !filters.inStock })}
          className={cn('relative h-6 w-11 rounded-full transition', filters.inStock ? 'bg-champagne-500' : 'bg-ink-200 dark:bg-ink-700')}
        >
          <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all', filters.inStock ? 'left-[22px]' : 'left-0.5')} />
        </button>
      </label>
    </aside>
  )
}
