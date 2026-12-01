import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categoryApi, productApi } from '@/lib/api'
import type { Category, Product } from '@/types'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Skeleton } from '@/components/ui/Skeleton'
import { ProductGrid } from '@/components/product/ProductCard'

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [featured, setFeatured] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([categoryApi.list(), productApi.list({ sort: 'featured', limit: 4 })])
      .then(([categoryRes, productRes]) => {
        setCategories(categoryRes.items ?? [])
        setFeatured(productRes.items ?? [])
      })
      .catch(() => undefined)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="container-shell py-10 sm:py-14">
      <Breadcrumbs items={[{ label: 'Categories' }]} />
      <div className="mt-10 max-w-3xl">
        <p className="eyebrow">The collections</p>
        <h1 className="mt-4 font-display text-5xl leading-tight sm:text-6xl">Curated by <em>craft.</em></h1>
        <p className="mt-5 text-base leading-7 text-muted">From the first note of a song to the quiet of a well-made room — explore objects grouped by the moments they belong to.</p>
      </div>

      <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="aspect-[5/4] rounded-3xl" />)
          : categories.map((category, i) => (
              <motion.div key={category._id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}>
                <Link to={`/shop?category=${category.slug}`} className="group relative block aspect-[5/4] overflow-hidden rounded-3xl surface-muted">
                  <img src={category.image} alt={category.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" onError={(e) => { e.currentTarget.src = '/placeholder.svg' }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-champagne-200">{category.productCount ?? 'Curated'} pieces</p>
                    <h2 className="mt-1 flex items-center justify-between font-display text-3xl text-white">
                      {category.name}
                      <ArrowUpRight className="h-6 w-6 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                    </h2>
                    {category.description && <p className="mt-1 text-xs text-white/60">{category.description}</p>}
                  </div>
                </Link>
              </motion.div>
            ))}
      </div>

      <section className="section">
        <SectionHeading eyebrow="Editor's picks" title="Across every collection" actionLabel="Shop everything" actionTo="/shop" />
        <ProductGrid products={featured} loading={loading} />
      </section>
    </div>
  )
}
