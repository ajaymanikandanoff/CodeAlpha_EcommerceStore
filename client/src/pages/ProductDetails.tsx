import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Check,
  ChevronRight,
  Heart,
  Plus,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  ThumbsUp,
  Trash2,
  Truck,
  Undo2,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { productApi } from '@/lib/api'
import type { Product, Review } from '@/types'
import { useAuth } from '@/context/AuthContext'
import { useShop } from '@/context/ShopContext'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { DetailSkeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/ui/States'
import { Badge } from '@/components/ui/Badge'
import { Rating } from '@/components/ui/Rating'
import { ProductGrid } from '@/components/product/ProductCard'
import { QuantitySelector } from '@/components/ui/QuantitySelector'
import { cn, discountPercent, formatDate, formatPrice, productImage, resolveMediaUrl } from '@/lib/utils'

type Tab = 'story' | 'specs' | 'reviews'

export default function ProductDetails() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { addToCart, toggleWishlist, isWishlisted, viewProduct } = useShop()
  const [product, setProduct] = useState<Product | null>(null)
  const [related, setRelated] = useState<Product[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState(0)
  const [tab, setTab] = useState<Tab>('story')
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewTitle, setReviewTitle] = useState('')
  const [reviewComment, setReviewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    productApi
      .getBySlug(slug)
      .then(async (data) => {
        if (!active) return
        setProduct(data)
        setActiveImage(0)
        setQuantity(1)
        viewProduct(data)
        const [relatedRes, reviewsRes] = await Promise.allSettled([
          productApi.related(data._id),
          productApi.reviews(data._id, { limit: 6 }),
        ])
        if (!active) return
        if (relatedRes.status === 'fulfilled') setRelated(relatedRes.value.items ?? [])
        if (reviewsRes.status === 'fulfilled') setReviews(reviewsRes.value.items ?? [])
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
  }, [slug, viewProduct])

  const images = useMemo(
    () => (product?.images?.length ? product.images.map((img) => resolveMediaUrl(img)) : ['/placeholder.svg']),
    [product],
  )
  const discount = product ? discountPercent(product) : 0
  const wished = product ? isWishlisted(product._id) : false
  const inStock = Number(product?.stock ?? 0) > 0

  const submitReview = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!product || !user) return
    if (reviewComment.trim().length < 10) {
      toast.error('Please write at least 10 characters')
      return
    }
    setSubmitting(true)
    try {
      const { review } = await productApi.createReview(product._id, { rating: reviewRating, title: reviewTitle.trim(), comment: reviewComment.trim() })
      setReviews((current) => [review, ...current])
      setReviewTitle('')
      setReviewComment('')
      setReviewRating(5)
      toast.success('Thank you for your review')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not submit review')
    } finally {
      setSubmitting(false)
    }
  }

  const deleteReview = async (id: string) => {
    try {
      await productApi.deleteReview(id)
      setReviews((current) => current.filter((review) => review._id !== id))
      toast.success('Review removed')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not remove review')
    }
  }

  if (loading) return <DetailSkeleton />
  if (error || !product) {
    return (
      <div className="container-shell py-16">
        <ErrorState title="Product unavailable" description={error || 'This product could not be found.'} onRetry={() => navigate('/shop')} />
      </div>
    )
  }

  const categoryName = typeof product.category === 'object' ? product.category.name : 'Collection'

  return (
    <div className="container-shell py-10 sm:py-14">
      <Breadcrumbs items={[{ label: 'Shop', to: '/shop' }, { label: categoryName, to: `/shop?category=${typeof product.category === 'object' ? product.category.slug : ''}` }, { label: product.name }]} />

      <div className="mt-9 grid gap-12 lg:grid-cols-[1.05fr_.95fr]">
        <div>
          <motion.div
            key={activeImage}
            initial={{ opacity: 0.5, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
            className="relative aspect-square overflow-hidden rounded-[2rem] surface-muted"
          >
            <img src={productImage(product, activeImage)} alt={`${product.name} view ${activeImage + 1}`} className="h-full w-full object-cover" onError={(e) => { e.currentTarget.src = '/placeholder.svg' }} />
            {discount > 0 && <Badge tone="gold" className="absolute left-5 top-5">Save {discount}%</Badge>}
            {product.badge && <Badge tone="ink" className="absolute left-5 top-5">{product.badge}</Badge>}
            <button
              onClick={() => void toggleWishlist(product)}
              aria-label="Toggle wishlist"
              className={cn('absolute right-5 top-5 grid h-12 w-12 place-items-center rounded-full backdrop-blur transition', wished ? 'bg-rose-500 text-white' : 'bg-white/85 text-ink-950 dark:bg-ink-950/70 dark:text-white')}
            >
              <Heart size={20} className={wished ? 'fill-current' : ''} />
            </button>
          </motion.div>

          <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
            {images.map((image, index) => (
              <button
                key={`${image}-${index}`}
                onClick={() => setActiveImage(index)}
                className={cn('h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition', activeImage === index ? 'border-champagne-400' : 'border-transparent opacity-60 hover:opacity-100')}
              >
                <img src={image} alt="" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.src = '/placeholder.svg' }} />
              </button>
            ))}
          </div>
        </div>

        <div className="lg:py-3">
          <div className="flex items-center justify-between gap-4">
            <p className="eyebrow">{product.brand || categoryName}</p>
            <button
              onClick={() => {
                void navigator.clipboard.writeText(window.location.href).then(() => toast.success('Link copied')).catch(() => toast.error('Could not copy link'))
              }}
              className="grid h-9 w-9 place-items-center rounded-full surface-muted transition hover:text-champagne-600"
              aria-label="Share product"
            >
              <Share2 size={16} />
            </button>
          </div>
          <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">{product.name}</h1>
          <button onClick={() => setTab('reviews')} className="mt-4 flex items-center gap-2 text-sm">
            <Rating value={product.averageRating} count={product.reviewCount ?? product.numReviews} />
            <ChevronRight size={14} className="text-muted" />
          </button>

          <div className="mt-7 flex items-baseline gap-3">
            <span className="font-display text-3xl">{formatPrice(product.price)}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-base text-muted line-through">{formatPrice(product.compareAtPrice)}</span>
            )}
          </div>
          <p className="mt-1 text-xs text-muted">Tax included. Shipping calculated at checkout.</p>

          <p className="mt-7 text-sm leading-7 text-muted">{product.shortDescription || product.description}</p>

          {product.features && product.features.length > 0 && (
            <ul className="mt-6 space-y-2.5">
              {product.features.slice(0, 4).map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm">
                  <Check size={16} className="mt-0.5 shrink-0 text-champagne-600" /> {feature}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-9 flex items-center gap-4">
            <QuantitySelector value={quantity} onChange={setQuantity} max={Math.max(product.stock, 1)} />
            <span className={cn('text-xs font-semibold', inStock ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500')}>
              {inStock ? `${product.stock} in stock` : 'Currently unavailable'}
            </span>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              disabled={!inStock}
              onClick={() => void addToCart(product, quantity)}
              className="btn-primary flex-1 !py-4"
            >
              <ShoppingBag size={17} /> Add to bag — {formatPrice(product.price * quantity)}
            </button>
            <button
              disabled={!inStock}
              onClick={() => {
                void addToCart(product, quantity).then(() => navigate('/checkout'))
              }}
              className="btn-secondary !py-4"
            >
              Buy now
            </button>
          </div>

          <div className="mt-8 grid gap-3 border-t border-black/[.06] pt-7 dark:border-white/10 sm:grid-cols-3">
            {[
              { icon: Truck, title: 'Free delivery', body: 'On orders over $150' },
              { icon: Undo2, title: '30-day returns', body: 'No questions asked' },
              { icon: ShieldCheck, title: '2-year warranty', body: 'Considered assurance' },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="flex items-start gap-2.5">
                <Icon size={17} className="mt-0.5 shrink-0 text-champagne-600" />
                <div>
                  <p className="text-xs font-bold">{title}</p>
                  <p className="text-[11px] text-muted">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="mt-20">
        <div className="flex gap-8 overflow-x-auto border-b border-black/[.07] dark:border-white/10">
          {([['story', 'Description'], ['specs', 'Specifications'], ['reviews', `Reviews (${reviews.length || product.reviewCount || 0})`]] as [Tab, string][]).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={cn('relative whitespace-nowrap pb-4 text-sm font-semibold transition', tab === key ? 'text-[var(--text)]' : 'text-muted hover:text-[var(--text)]')}
            >
              {label}
              {tab === key && <motion.span layoutId="product-tab" className="absolute inset-x-0 -bottom-px h-0.5 bg-champagne-500" />}
            </button>
          ))}
        </div>

        <div className="py-9">
          {tab === 'story' && (
            <div className="grid gap-10 lg:grid-cols-[1.2fr_.8fr]">
              <div>
                <h2 className="font-display text-2xl">The story</h2>
                <p className="mt-4 max-w-3xl text-sm leading-8 text-muted">{product.description || product.shortDescription}</p>
              </div>
              {product.features && product.features.length > 0 && (
                <div className="card p-7">
                  <h3 className="font-display text-xl">Highlights</h3>
                  <ul className="mt-5 space-y-3">
                    {product.features.map((feature) => (
                      <li key={feature} className="flex gap-3 text-sm"><Check size={15} className="mt-1 shrink-0 text-champagne-600" /> {feature}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {tab === 'specs' && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(product.specifications ?? []).length ? product.specifications!.map((spec) => (
                <div key={spec.key} className="rounded-2xl surface-muted p-5">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-muted">{spec.key}</p>
                  <p className="mt-2 text-sm font-semibold">{spec.value}</p>
                </div>
              )) : <p className="text-sm text-muted">No specifications listed for this piece.</p>}
              <div className="rounded-2xl surface-muted p-5">
                <p className="text-[10px] uppercase tracking-[0.16em] text-muted">Brand</p>
                <p className="mt-2 text-sm font-semibold">{product.brand || 'AURELIA'}</p>
              </div>
            </div>
          )}

          {tab === 'reviews' && (
            <div className="grid gap-12 lg:grid-cols-[1fr_.85fr]">
              <div>
                <div className="flex flex-wrap items-center gap-6">
                  <span className="font-display text-5xl">{(product.averageRating || 0).toFixed(1)}</span>
                  <div>
                    <Rating value={product.averageRating} size={17} />
                    <p className="mt-1 text-xs text-muted">Based on {product.reviewCount ?? reviews.length} reviews</p>
                  </div>
                </div>
                <div className="mt-8 space-y-4">
                  {reviews.length ? reviews.map((review) => {
                    const reviewUser = typeof review.user === 'object' ? review.user : null
                    const canDelete = user && (user.role === 'admin' || reviewUser?.id === user.id || reviewUser?._id === user._id)
                    return (
                      <div key={review._id} className="card p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-3">
                              <span className="grid h-9 w-9 place-items-center rounded-full bg-champagne-100 text-xs font-bold text-champagne-800 dark:bg-champagne-300/15 dark:text-champagne-200">
                                {(reviewUser?.name || 'Guest')[0]}
                              </span>
                              <div>
                                <p className="text-sm font-bold">{reviewUser?.name || 'Verified buyer'}</p>
                                <p className="text-[11px] text-muted">{formatDate(review.createdAt)}</p>
                              </div>
                            </div>
                            <div className="mt-3 flex items-center gap-1">
                              {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={13} className={i < review.rating ? 'fill-champagne-400 text-champagne-400' : 'text-ink-300'} />)}
                              {review.title && <span className="ml-2 text-sm font-semibold">{review.title}</span>}
                            </div>
                          </div>
                          {canDelete && <button onClick={() => void deleteReview(review._id)} className="text-muted transition hover:text-rose-500" aria-label="Delete review"><Trash2 size={15} /></button>}
                        </div>
                        <p className="mt-3 text-sm leading-6 text-muted">{review.comment}</p>
                        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted"><ThumbsUp size={12} /> Verified purchase</p>
                      </div>
                    )
                  }) : <p className="text-sm text-muted">No reviews yet. Be the first to share your experience.</p>}
                </div>
              </div>

              <div className="card h-fit p-7">
                <h3 className="font-display text-2xl">Share your experience</h3>
                {user ? (
                  <form onSubmit={submitReview} className="mt-6 space-y-5">
                    <div>
                      <p className="label">Your rating</p>
                      <div className="flex gap-1.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <button type="button" key={i} onClick={() => setReviewRating(i + 1)} aria-label={`${i + 1} stars`}>
                            <Star size={25} className={i < reviewRating ? 'fill-champagne-400 text-champagne-400' : 'text-ink-300 dark:text-ink-700'} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="label" htmlFor="review-title">Title</label>
                      <input id="review-title" className="input" value={reviewTitle} onChange={(e) => setReviewTitle(e.target.value)} placeholder="Sum it up" maxLength={90} />
                    </div>
                    <div>
                      <label className="label" htmlFor="review-comment">Review</label>
                      <textarea id="review-comment" className="input min-h-28 resize-none" value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} placeholder="What stood out to you?" />
                    </div>
                    <button disabled={submitting} className="btn-primary w-full" type="submit">{submitting ? 'Publishing…' : 'Publish review'}</button>
                  </form>
                ) : (
                  <div className="mt-5 text-center">
                    <p className="text-sm text-muted">Sign in to leave a review.</p>
                    <Link to="/login" className="btn-primary mt-5">Sign in</Link>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section border-t border-black/[.06] dark:border-white/10">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Pairs beautifully</p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl">You may also like</h2>
          </div>
          <Link to="/shop" className="link-underline hidden text-sm font-semibold sm:block">See all</Link>
        </div>
        <ProductGrid products={related} empty={<div className="rounded-2xl surface-muted p-8 text-sm text-muted">More recommendations are on their way.</div>} />
      </section>

      <section className="mb-10">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-2xl">Recently viewed</h2>
        </div>
        <RecentlyViewedCarousel excludeId={product._id} />
      </section>
    </div>
  )
}

function RecentlyViewedCarousel({ excludeId }: { excludeId: string }) {
  const { recentlyViewed } = useShop()
  const items = recentlyViewed.filter((item) => item._id !== excludeId).slice(0, 5)
  if (!items.length) return null
  return (
    <div className="flex gap-4 overflow-x-auto pb-3">
      {items.map((item) => (
        <Link key={item._id} to={`/product/${item.slug}`} className="group flex min-w-[220px] items-center gap-3 rounded-2xl surface-muted p-3 transition hover:surface">
          <img src={productImage(item)} alt="" className="h-16 w-16 rounded-xl object-cover" />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold">{item.name}</p>
            <p className="mt-1 text-xs text-muted">{formatPrice(item.price)}</p>
          </div>
          <Plus size={14} className="ml-auto shrink-0 text-muted transition group-hover:text-champagne-500" />
        </Link>
      ))}
    </div>
  )
}
