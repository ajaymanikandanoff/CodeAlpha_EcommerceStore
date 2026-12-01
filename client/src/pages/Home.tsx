import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Check, ShieldCheck, Sparkles, Star, Truck, Undo2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categoryApi, productApi } from '@/lib/api'
import type { Category, Product } from '@/types'
import { ProductGrid } from '@/components/product/ProductCard'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { ErrorState } from '@/components/ui/States'
import { Skeleton } from '@/components/ui/Skeleton'
import { formatPrice } from '@/lib/utils'

const fallbackCategories: Category[] = [
  { _id: '1', name: 'Audio', slug: 'audio', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85', description: 'Sound, refined' },
  { _id: '2', name: 'Wearables', slug: 'wearables', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85', description: 'Time, reimagined' },
  { _id: '3', name: 'Home', slug: 'home', image: 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=900&q=85', description: 'Spaces with soul' },
  { _id: '4', name: 'Cameras', slug: 'cameras', image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=85', description: 'Moments, preserved' },
]

export default function Home() {
  const [featured, setFeatured] = useState<Product[]>([])
  const [newArrivals, setNewArrivals] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>(fallbackCategories)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    Promise.all([
      productApi.list({ sort: 'featured', limit: 8 }),
      productApi.list({ sort: 'newest', limit: 4 }),
      categoryApi.list(),
    ])
      .then(([featuredRes, arrivalsRes, categoryRes]) => {
        if (!active) return
        setFeatured(featuredRes.items ?? [])
        setNewArrivals(arrivalsRes.items ?? [])
        if (categoryRes.items?.length) setCategories(categoryRes.items)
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
  }, [])

  return (
    <>
      <Hero />
      <Marquee />
      <CategoryRail categories={categories} loading={loading} />

      <section className="container-shell section">
        <SectionHeading
          eyebrow="The considered edit"
          title="Objects worth keeping"
          description="A tightly curated collection of design-led essentials, selected for the way they make everyday life feel."
          actionLabel="Shop the collection"
          actionTo="/shop"
        />
        {error ? <ErrorState description={error} onRetry={() => window.location.reload()} /> : <ProductGrid products={featured} loading={loading} />}
      </section>

      <EditorialSplit />
      <ValueProps />

      <section className="surface-muted py-20 sm:py-28">
        <div className="container-shell">
          <SectionHeading
            eyebrow="Just arrived"
            title="Fresh perspectives"
            description="The newest additions to the AURELIA collection."
            actionLabel="All new arrivals"
            actionTo="/shop?sort=newest"
          />
          {error ? <ErrorState description={error} /> : <ProductGrid products={newArrivals} loading={loading} />}
        </div>
      </section>

      <Testimonials />
      <NewsletterBanner />
    </>
  )
}

function Hero() {
  return (
    <section className="relative min-h-[680px] overflow-hidden bg-ink-950 text-white lg:min-h-[760px]">
      <div className="absolute inset-0">
        <motion.img
          initial={{ scale: 1.12, opacity: 0.5 }}
          animate={{ scale: 1, opacity: 0.72 }}
          transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
          src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=2000&q=90"
          alt="Premium over-ear headphones"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/85 to-ink-950/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-noise opacity-30" />
      </div>

      <div className="container-shell relative z-10 flex min-h-[680px] flex-col justify-center py-24 lg:min-h-[760px]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="max-w-2xl"
        >
          <div className="mb-7 flex items-center gap-3">
            <span className="h-px w-10 bg-champagne-300" />
            <span className="text-[11px] font-bold uppercase tracking-[0.32em] text-champagne-300">Autumn / Winter Edit</span>
          </div>
          <h1 className="font-display text-[3.2rem] leading-[0.98] sm:text-6xl lg:text-[5.5rem]">
            The art of <em className="font-normal text-champagne-200">living well.</em>
          </h1>
          <p className="mt-7 max-w-lg text-sm leading-7 text-white/65 sm:text-base">
            Extraordinary objects, quietly made. Discover a collection where considered design meets the rituals of everyday life.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link to="/shop" className="btn bg-champagne-300 px-8 text-ink-950 transition hover:bg-white">
              Explore the collection <ArrowRight size={16} />
            </Link>
            <Link to="/about" className="btn border border-white/25 text-white transition hover:border-champagne-300 hover:text-champagne-300">
              Our philosophy
            </Link>
          </div>
          <div className="mt-14 flex flex-wrap gap-10 border-t border-white/15 pt-6">
            {[
              ['24k+', 'Happy customers'],
              ['120+', 'Curated objects'],
              ['4.9', 'Average rating'],
            ].map(([value, label]) => (
              <div key={label}>
                <p className="font-display text-2xl text-champagne-200">{value}</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-white/45">{label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, delay: 0.5 }}
          className="glass absolute bottom-14 right-8 hidden max-w-[280px] rounded-2xl p-5 xl:block"
        >
          <div className="flex items-center gap-1 text-champagne-200">
            {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={13} className="fill-current" />)}
          </div>
          <p className="mt-3 font-display text-lg leading-snug">“The detail is extraordinary. It feels less like a purchase and more like an investment.”</p>
          <p className="mt-3 text-[10px] uppercase tracking-[0.15em] text-white/50">Elena R. — Verified buyer</p>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-white/40 lg:flex"
      >
        <span className="text-[9px] uppercase tracking-[0.24em]">Scroll</span>
        <motion.span animate={{ y: [0, 8, 0] }} transition={{ duration: 1.8, repeat: Infinity }} className="h-8 w-px bg-white/40" />
      </motion.div>
    </section>
  )
}

function Marquee() {
  const words = ['Considered design', 'Enduring quality', 'Quiet innovation', 'Thoughtful details', 'Made to last']
  return (
    <div className="overflow-hidden border-y border-black/[.06] bg-champagne-100 py-4 dark:border-white/10 dark:bg-champagne-300/[.06]">
      <div className="flex w-max animate-marquee gap-12">
        {[...words, ...words].map((word, i) => (
          <span key={i} className="flex items-center gap-12 whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.24em] text-champagne-800 dark:text-champagne-200">
            {word} <Sparkles size={13} />
          </span>
        ))}
      </div>
    </div>
  )
}

function CategoryRail({ categories, loading }: { categories: Category[]; loading: boolean }) {
  return (
    <section className="container-shell py-20 sm:py-24">
      <SectionHeading eyebrow="Explore" title="Find your category" description="Every object has a place. Explore the collections that define AURELIA." />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="aspect-[4/5] rounded-3xl" />)
          : categories.slice(0, 4).map((category, i) => (
              <motion.div
                key={category._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
              >
                <Link to={`/shop?category=${category.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-3xl surface-muted">
                  <img
                    src={category.image || fallbackCategories[i % fallbackCategories.length]?.image}
                    alt={category.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    onError={(e) => { e.currentTarget.src = fallbackCategories[i % fallbackCategories.length]?.image || '/placeholder.svg' }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-white/60">{category.productCount ?? 'Curated'} pieces</p>
                    <h3 className="mt-1 flex items-center justify-between font-display text-xl text-white sm:text-2xl">
                      {category.name}
                      <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                    </h3>
                  </div>
                </Link>
              </motion.div>
            ))}
      </div>
    </section>
  )
}

function EditorialSplit() {
  return (
    <section className="container-shell section">
      <div className="grid overflow-hidden rounded-[2.5rem] bg-ink-950 text-white lg:grid-cols-2">
        <div className="relative min-h-[380px] lg:min-h-[560px]">
          <img
            src="https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=1400&q=90"
            alt="Minimalist interior"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/40 to-transparent" />
        </div>
        <div className="flex flex-col justify-center p-10 sm:p-14 lg:p-16">
          <p className="eyebrow text-champagne-300">The AURELIA standard</p>
          <h2 className="mt-5 font-display text-4xl leading-tight sm:text-5xl">
            Less, but <em className="text-champagne-200">extraordinary.</em>
          </h2>
          <p className="mt-6 max-w-md text-sm leading-7 text-white/60">
            We partner with makers who obsess over the details most people never notice — the weight of a dial, the grain of leather, the warmth of light. The result is a collection built to be lived with, not merely owned.
          </p>
          <div className="mt-9 space-y-4">
            {['Materials chosen for longevity', 'Design that transcends trends', 'Every piece individually checked'].map((line) => (
              <div key={line} className="flex items-center gap-3 text-sm text-white/80">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-champagne-300/20 text-champagne-200"><Check size={13} /></span>
                {line}
              </div>
            ))}
          </div>
          <Link to="/about" className="btn mt-10 w-fit border border-white/25 text-white transition hover:border-champagne-300 hover:text-champagne-300">
            Read our story <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  )
}

function ValueProps() {
  const props = [
    { icon: Truck, title: 'White-glove delivery', body: 'Complimentary on orders over $150, with careful packaging.' },
    { icon: ShieldCheck, title: 'Two-year assurance', body: 'Every piece is backed by our considered guarantee.' },
    { icon: Undo2, title: '30-day returns', body: 'Changed your mind? Returns are effortless and free.' },
  ]
  return (
    <section className="container-shell">
      <div className="grid gap-4 md:grid-cols-3">
        {props.map(({ icon: Icon, title, body }) => (
          <div key={title} className="card flex items-start gap-4 p-6">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-champagne-100 text-champagne-700 dark:bg-champagne-300/15 dark:text-champagne-200">
              <Icon size={19} />
            </span>
            <div>
              <h3 className="text-sm font-bold">{title}</h3>
              <p className="mt-1 text-xs leading-5 text-muted">{body}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Testimonials() {
  const quotes = [
    { quote: 'Packaging that felt like a gift, and a product that exceeded every expectation.', name: 'Marcus T.', role: 'Audio collector' },
    { quote: 'The attention to detail is remarkable. AURELIA has become my default for gifts.', name: 'Priya S.', role: 'Architect' },
    { quote: 'Beautiful objects, honest descriptions, and delivery in two days. Rare combination.', name: 'James L.', role: 'Designer' },
  ]
  return (
    <section className="container-shell section">
      <SectionHeading eyebrow="Kind words" title="Loved by the discerning" centered />
      <div className="grid gap-5 md:grid-cols-3">
        {quotes.map((item, i) => (
          <motion.figure
            key={item.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="card p-7"
          >
            <div className="flex gap-1 text-champagne-400">
              {Array.from({ length: 5 }).map((_, s) => <Star key={s} size={13} className="fill-current" />)}
            </div>
            <blockquote className="mt-5 font-display text-lg leading-relaxed">“{item.quote}”</blockquote>
            <figcaption className="mt-6 text-xs">
              <span className="font-bold">{item.name}</span>
              <span className="text-muted"> — {item.role}</span>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  )
}

function NewsletterBanner() {
  return (
    <section className="container-shell pb-8">
      <div className="relative overflow-hidden rounded-[2.5rem] bg-champagne-100 px-8 py-16 text-center dark:bg-champagne-300/[.08] sm:px-16">
        <div className="absolute inset-0 bg-noise opacity-40" />
        <div className="relative">
          <p className="eyebrow">Private access</p>
          <h2 className="mx-auto mt-4 max-w-2xl font-display text-4xl leading-tight sm:text-5xl">Be first to know what arrives next.</h2>
          <p className="mx-auto mt-4 max-w-md text-sm text-muted">Members receive early access to new collections, private events and the occasional surprise.</p>
          <Link to="/register" className="btn-primary mt-8">
            Join AURELIA <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  )
}

export function HomeFeaturedPrice({ product }: { product: Product }) {
  return <span>{formatPrice(product.price)}</span>
}
