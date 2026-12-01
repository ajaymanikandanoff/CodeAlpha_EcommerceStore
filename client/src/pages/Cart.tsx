import { motion } from 'framer-motion'
import { ArrowRight, ShoppingBag, Trash2, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useShop } from '@/context/ShopContext'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { EmptyState } from '@/components/ui/States'
import { QuantitySelector } from '@/components/ui/QuantitySelector'
import { formatPrice, productImage } from '@/lib/utils'

export default function Cart() {
  const { cart, updateQuantity, removeFromCart } = useShop()
  const freeShippingRemaining = Math.max(0, 150 - cart.subtotal)
  const progress = Math.min(100, (cart.subtotal / 150) * 100)

  return (
    <div className="container-shell py-10 sm:py-14">
      <Breadcrumbs items={[{ label: 'Shopping bag' }]} />
      <div className="mt-9 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Your selection</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl">Shopping bag</h1>
        </div>
        <p className="text-sm text-muted">{cart.totalItems} {cart.totalItems === 1 ? 'piece' : 'pieces'}</p>
      </div>

      {cart.items.length === 0 ? (
        <div className="mt-12">
          <EmptyState
            icon={ShoppingBag}
            title="Your bag is waiting"
            description="Discover objects that make everyday rituals feel extraordinary."
            actionLabel="Explore the collection"
            actionTo="/shop"
          />
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            <div className="mb-6 rounded-2xl surface-muted p-5">
              <div className="flex items-center gap-3">
                <Truck size={18} className="text-champagne-600" />
                <p className="text-xs font-semibold">
                  {freeShippingRemaining > 0 ? (
                    <>You are <span className="text-champagne-600 dark:text-champagne-300">{formatPrice(freeShippingRemaining)}</span> away from complimentary delivery</>
                  ) : (
                    <span className="text-emerald-600 dark:text-emerald-400">Complimentary delivery unlocked</span>
                  )}
                </p>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                <motion.div className="h-full rounded-full bg-champagne-500" animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
              </div>
            </div>

            <div className="divide-y divide-black/[.06] dark:divide-white/10">
              {cart.items.map((item) => (
                <motion.div key={item.product?._id} layout className="flex gap-4 py-6 sm:gap-6">
                  <Link to={`/product/${item.product?.slug}`} className="h-28 w-24 shrink-0 overflow-hidden rounded-2xl surface-muted sm:h-36 sm:w-32">
                    <img src={productImage(item.product)} alt={item.product?.name} className="h-full w-full object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{item.product?.brand || 'AURELIA'}</p>
                        <Link to={`/product/${item.product?.slug}`} className="mt-1 block font-display text-lg leading-snug hover:text-champagne-600">{item.product?.name}</Link>
                        <p className="mt-1 text-xs text-muted">{formatPrice(item.product?.price || 0)} each</p>
                      </div>
                      <button
                        onClick={() => void removeFromCart(item.product._id)}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition hover:bg-rose-500/10 hover:text-rose-500"
                        aria-label={`Remove ${item.product?.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <QuantitySelector
                        size="sm"
                        value={item.quantity}
                        max={Math.max(Number(item.product?.stock || 1), 1)}
                        onChange={(value) => void updateQuantity(item.product._id, value)}
                      />
                      <span className="font-display text-lg">{formatPrice((item.product?.price || 0) * item.quantity)}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <Link to="/shop" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-[var(--text)]">
              ← Continue shopping
            </Link>
          </div>

          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="card p-7">
              <h2 className="font-display text-2xl">Order summary</h2>
              <div className="mt-6 space-y-3 text-sm">
                <Row label={`Subtotal (${cart.totalItems} items)`} value={formatPrice(cart.subtotal)} />
                <Row label="Shipping" value="Calculated at checkout" muted />
                <Row label="Tax" value="Calculated at checkout" muted />
              </div>
              <div className="divider my-6" />
              <div className="flex items-center justify-between">
                <span className="font-semibold">Total</span>
                <span className="font-display text-3xl">{formatPrice(cart.subtotal)}</span>
              </div>
              <Link to="/checkout" className="btn-primary mt-7 w-full !py-4">
                Proceed to checkout <ArrowRight size={16} />
              </Link>
              <p className="mt-4 text-center text-[11px] text-muted">Secure checkout · Test payment mode</p>
            </div>
            <div className="mt-4 rounded-2xl surface-muted p-5 text-xs leading-relaxed text-muted">
              Every order is backed by our two-year assurance and 30-day return promise.
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-muted">{label}</span>
      <span className={muted ? 'text-xs text-muted' : 'font-semibold'}>{value}</span>
    </div>
  )
}
