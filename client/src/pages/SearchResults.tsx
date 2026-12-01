import { useEffect, useState } from 'react'
import { Search, Sparkles } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { productApi } from '@/lib/api'
import type { Product } from '@/types'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { ProductGrid } from '@/components/product/ProductCard'
import { EmptyState } from '@/components/ui/States'
import { Pagination } from '@/components/ui/Pagination'
import { Skeleton } from '@/components/ui/Skeleton'

const trending = ['Headphones', 'Watch', 'Camera', 'Speaker', 'Leather', 'Lamp']

export default function SearchResults() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const [term, setTerm] = useState(params.get('q') ?? '')
  const [products, setProducts] = useState<Product[]>([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [loading, setLoading] = useState(Boolean(params.get('q')))
  const [suggestions, setSuggestions] = useState<string[]>([])

  const q = params.get('q') ?? ''
  const page = Number(params.get('page') ?? 1)

  useEffect(() => setTerm(q), [q])

  useEffect(() => {
    if (term.trim().length < 2) {
      setSuggestions([])
      return
    }
    const timer = window.setTimeout(() => {
      void productApi.suggestions(term.trim()).then((res) => setSuggestions((res.items ?? []).map((p) => p.name).slice(0, 5))).catch(() => setSuggestions([]))
    }, 250)
    return () => window.clearTimeout(timer)
  }, [term])

  useEffect(() => {
    if (!q) {
      setProducts([])
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    productApi
      .list({ q, page, limit: 12 })
      .then((res) => {
        if (!active) return
        setProducts(res.items ?? [])
        setTotal(res.total ?? 0)
        setPages(res.pages ?? 1)
      })
      .catch(() => {
        if (active) setProducts([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [q, page])

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!term.trim()) return
    setParams({ q: term.trim() })
  }

  return (
    <div className="container-shell py-10 sm:py-14">
      <Breadcrumbs items={[{ label: 'Search' }]} />
      <div className="mt-10 max-w-3xl">
        <p className="eyebrow">Discovery</p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl">Find your next favourite.</h1>
        <form onSubmit={submit} className="relative mt-8">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-muted" size={20} />
          <input
            autoFocus
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search products, brands, collections…"
            className="w-full rounded-full border border-black/10 surface py-4 pl-14 pr-32 text-sm shadow-soft outline-none transition focus:border-champagne-400 dark:border-white/10"
          />
          <button className="btn-primary absolute right-1.5 top-1.5 !py-2.5" type="submit">Search</button>
          {suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-10 overflow-hidden rounded-2xl border border-black/[.07] surface p-2 shadow-lift dark:border-white/10">
              {suggestions.map((suggestion) => (
                <button key={suggestion} type="button" onClick={() => { setTerm(suggestion); setParams({ q: suggestion }) }} className="flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-left text-sm transition hover:surface-muted">
                  <Search size={14} className="text-muted" /> {suggestion}
                </button>
              ))}
            </div>
          )}
        </form>

        {!q && (
          <div className="mt-7 flex flex-wrap items-center gap-2 text-xs text-muted">
            <Sparkles size={14} className="text-champagne-500" /> Trending:
            {trending.map((item) => (
              <button key={item} onClick={() => setParams({ q: item })} className="rounded-full surface-muted px-3 py-1.5 transition hover:text-champagne-600">{item}</button>
            ))}
          </div>
        )}
      </div>

      {q && (
        <div className="mt-12">
          <div className="mb-8 flex items-center justify-between border-b border-black/[.06] pb-5 dark:border-white/10">
            <p className="text-sm text-muted">
              {loading ? 'Searching…' : <><span className="font-bold text-[var(--text)]">{total}</span> results for <span className="font-bold text-[var(--text)]">“{q}”</span></>}
            </p>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="aspect-[4/5] rounded-3xl" />)}
            </div>
          ) : (
            <>
              <ProductGrid
                products={products}
                empty={
                  <EmptyState
                    title="No matches found"
                    description={`We couldn't find anything for “${q}”. Try a different term or browse the full collection.`}
                    actionLabel="Browse the shop"
                    actionTo="/shop"
                  />
                }
              />
              <Pagination page={page} pages={pages} onChange={(next) => setParams({ q, page: String(next) })} className="mt-14" />
            </>
          )}
        </div>
      )}

      {!q && (
        <div className="mt-16 grid gap-5 sm:grid-cols-3">
          {['Design-led audio', 'Everyday carry', 'Considered spaces'].map((title, i) => (
            <button key={title} onClick={() => navigate(`/shop?sort=${['rating', 'popular', 'newest'][i]}`)} className="card p-7 text-left transition hover:-translate-y-1">
              <p className="eyebrow">Collection {String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-3 font-display text-2xl">{title}</h3>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
