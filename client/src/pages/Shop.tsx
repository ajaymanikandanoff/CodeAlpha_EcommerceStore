import { useEffect, useMemo, useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { categoryApi, productApi } from '@/lib/api'
import type { Category, Product, ProductQuery } from '@/types'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { EmptyState } from '@/components/ui/States'
import { Pagination } from '@/components/ui/Pagination'
import { ProductGrid } from '@/components/product/ProductCard'
import { FilterPanel, type FilterState } from '@/components/product/FilterPanel'

const sorts = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'popular', label: 'Best selling' },
]

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const filters: FilterState = useMemo(
    () => ({
      category: params.get('category') ?? '',
      minPrice: params.get('minPrice') ?? '',
      maxPrice: params.get('maxPrice') ?? '',
      rating: params.get('rating') ?? '',
      inStock: params.get('inStock') === 'true',
    }),
    [params],
  )
  const sort = params.get('sort') ?? 'featured'
  const page = Number(params.get('page') ?? 1)
  const q = params.get('q') ?? ''

  useEffect(() => {
    void categoryApi.list().then((res) => setCategories(res.items ?? [])).catch(() => undefined)
  }, [])

  useEffect(() => {
    let active = true
    setLoading(true)
    const query: ProductQuery = { page, limit: 12, sort }
    if (filters.category) query.categorySlug = filters.category
    if (filters.minPrice) query.minPrice = filters.minPrice
    if (filters.maxPrice) query.maxPrice = filters.maxPrice
    if (filters.rating) query.rating = Number(filters.rating)
    if (filters.inStock) query.inStock = true
    if (q) query.q = q

    productApi
      .list(query)
      .then((res) => {
        if (!active) return
        setProducts(res.items ?? [])
        setTotal(res.total ?? 0)
        setPages(res.pages ?? 1)
        setError(null)
      })
      .catch((err: Error) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [page, sort, filters.category, filters.minPrice, filters.maxPrice, filters.rating, filters.inStock, q])

  const update = (patch: Record<string, string | number | boolean>) => {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([key, value]) => {
      if (value === '' || value === false || value === 1 && key === 'page') next.delete(key)
      else next.set(key, String(value))
    })
    setParams(next)
  }

  const activeCount = [filters.category, filters.minPrice, filters.maxPrice, filters.rating, filters.inStock].filter(Boolean).length

  return (
    <div className="container-shell py-10 sm:py-14">
      <Breadcrumbs items={[{ label: 'Shop' }]} />
      <div className="mt-8 flex flex-col gap-6 border-b border-black/[.06] pb-8 dark:border-white/10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">The collection</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl">{q ? `Results for “${q}”` : 'Shop all objects'}</h1>
          <p className="mt-3 text-sm text-muted">{loading ? 'Curating…' : `${total} pieces selected for you`}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={() => setFiltersOpen(true)} className="btn-secondary lg:hidden">
            <SlidersHorizontal size={16} /> Filters {activeCount > 0 && `(${activeCount})`}
          </button>
          <label className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-muted">
            Sort
            <select
              value={sort}
              onChange={(e) => update({ sort: e.target.value, page: 1 })}
              className="rounded-full border border-black/10 bg-transparent px-4 py-2.5 text-xs font-semibold normal-case tracking-normal text-[var(--text)] outline-none dark:border-white/15"
            >
              {sorts.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
        </div>
      </div>

      {activeCount > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {filters.category && <Chip label={categories.find((c) => c.slug === filters.category)?.name || filters.category} onRemove={() => update({ category: '', page: 1 })} />}
          {filters.minPrice && <Chip label={`From $${filters.minPrice}`} onRemove={() => update({ minPrice: '', page: 1 })} />}
          {filters.maxPrice && <Chip label={`Up to $${filters.maxPrice}`} onRemove={() => update({ maxPrice: '', page: 1 })} />}
          {filters.rating && <Chip label={`${filters.rating}★ & up`} onRemove={() => update({ rating: '', page: 1 })} />}
          {filters.inStock && <Chip label="In stock" onRemove={() => update({ inStock: false, page: 1 })} />}
        </div>
      )}

      <div className="mt-10 grid gap-12 lg:grid-cols-[240px_1fr]">
        <FilterPanel
          categories={categories}
          filters={filters}
          onChange={(next) => setParams(buildParams(params, next))}
          onClear={() => setParams(buildParams(params, { category: '', minPrice: '', maxPrice: '', rating: '', inStock: false }))}
          className="hidden lg:block"
        />

        <div>
          {error ? (
            <div className="card p-8 text-center text-sm text-rose-500">{error}</div>
          ) : (
            <ProductGrid
              products={products}
              loading={loading}
              empty={
                <EmptyState
                  title="Nothing matches just yet"
                  description="Try widening your filters or explore the full collection."
                  actionLabel="Clear filters"
                  onAction={() => setParams(buildParams(params, { category: '', minPrice: '', maxPrice: '', rating: '', inStock: false }))}
                />
              }
            />
          )}
          <Pagination page={page} pages={pages} onChange={(next) => update({ page: next })} className="mt-16" />
        </div>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-[95] bg-ink-950/60 backdrop-blur-sm lg:hidden" onClick={() => setFiltersOpen(false)}>
          <div className="h-full w-[85%] max-w-sm overflow-y-auto surface p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-8 flex items-center justify-between">
              <span className="font-display text-2xl">Refine</span>
              <button className="grid h-10 w-10 place-items-center rounded-full surface-muted" onClick={() => setFiltersOpen(false)} aria-label="Close filters"><X size={18} /></button>
            </div>
            <FilterPanel
              categories={categories}
              filters={filters}
              onChange={(next) => setParams(buildParams(params, next))}
              onClear={() => setParams(buildParams(params, { category: '', minPrice: '', maxPrice: '', rating: '', inStock: false }))}
            />
            <button className="btn-primary mt-8 w-full" onClick={() => setFiltersOpen(false)}>Show {total} results</button>
          </div>
        </div>
      )}
    </div>
  )
}

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button onClick={onRemove} className="inline-flex items-center gap-2 rounded-full surface-muted px-3 py-1.5 text-xs font-semibold">
      {label} <X size={12} />
    </button>
  )
}

function buildParams(current: URLSearchParams, filters: FilterState): URLSearchParams {
  const next = new URLSearchParams(current)
  const entries: [string, string | boolean][] = [
    ['category', filters.category],
    ['minPrice', filters.minPrice],
    ['maxPrice', filters.maxPrice],
    ['rating', filters.rating],
    ['inStock', filters.inStock],
  ]
  entries.forEach(([key, value]) => {
    if (value === '' || value === false) next.delete(key)
    else next.set(key, String(value))
  })
  next.delete('page')
  return next
}
