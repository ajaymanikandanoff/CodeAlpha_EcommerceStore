import { motion } from 'framer-motion'
import { Heart, Plus, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useShop } from '@/context/ShopContext'
import { Badge } from '@/components/ui/Badge'
import { Rating } from '@/components/ui/Rating'
import { cn, discountPercent, formatPrice, productImage } from '@/lib/utils'
import type { Product } from '@/types'

function categoryName(product: Product): string {
  return typeof product.category === 'object' ? product.category.name : 'Collection'
}

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { addToCart, toggleWishlist, isWishlisted } = useShop()
  const wished = isWishlisted(product._id)
  const discount = discountPercent(product)
  const outOfStock = Number(product.stock || 0) <= 0

  return (
    <motion.article
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.06, 0.3) }}
      className="group relative"
    >
      <div className="relative overflow-hidden rounded-[1.75rem] surface-muted">
        <Link to={`/product/${product.slug}`} className="block aspect-[4/5] overflow-hidden">
          <img
            src={productImage(product)}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
            onError={(e) => {
              e.currentTarget.src = '/placeholder.svg'
            }}
          />
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-2">
          {discount > 0 && <Badge tone="gold">-{discount}%</Badge>}
          {product.badge && !discount && <Badge tone="ink">{product.badge}</Badge>}
          {outOfStock && <Badge tone="red">Sold out</Badge>}
        </div>

        <button
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          onClick={() => void toggleWishlist(product)}
          className={cn(
            'absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full backdrop-blur-md transition-all duration-300',
            wished ? 'bg-rose-500 text-white' : 'bg-white/85 text-ink-950 hover:bg-white dark:bg-ink-950/70 dark:text-white',
          )}
        >
          <Heart size={17} className={wished ? 'fill-current' : ''} />
        </button>

        <div className="absolute inset-x-3 bottom-3 translate-y-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <button
            disabled={outOfStock}
            onClick={() => void addToCart(product)}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-ink-950 px-4 py-3 text-xs font-bold uppercase tracking-[0.1em] text-white shadow-lg transition hover:bg-champagne-500 hover:text-ink-950 disabled:opacity-50 dark:bg-white dark:text-ink-950 dark:hover:bg-champagne-300"
          >
            {outOfStock ? <ShoppingBag size={15} /> : <Plus size={15} />}
            {outOfStock ? 'Unavailable' : 'Quick add'}
          </button>
        </div>
      </div>

      <div className="pt-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">{product.brand || categoryName(product)}</p>
          <Rating value={product.averageRating} count={product.reviewCount ?? product.numReviews} size={11} />
        </div>
        <Link to={`/product/${product.slug}`} className="mt-1 block truncate font-display text-lg leading-snug transition-colors hover:text-champagne-600 dark:hover:text-champagne-300">
          {product.name}
        </Link>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-sm font-bold">{formatPrice(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-xs text-muted line-through">{formatPrice(product.compareAtPrice)}</span>
          )}
        </div>
      </div>
    </motion.article>
  )
}

export function ProductGrid({ products, loading = false, empty }: { products: Product[]; loading?: boolean; empty?: React.ReactNode }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-4">
            <div className="skeleton aspect-[4/5] w-full rounded-[1.75rem]" />
            <div className="skeleton h-3 w-1/3" />
            <div className="skeleton h-4 w-4/5" />
          </div>
        ))}
      </div>
    )
  }
  if (!products.length) return <>{empty}</>
  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
      {products.map((product, i) => (
        <ProductCard key={product._id} product={product} index={i} />
      ))}
    </div>
  )
}

