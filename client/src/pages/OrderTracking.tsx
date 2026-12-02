import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, MapPin, Package, Search, Truck } from 'lucide-react'
import { useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { orderApi } from '@/lib/api'
import type { Order } from '@/types'
import { useAuth } from '@/context/AuthContext'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/States'
import { PageLoader } from '@/components/ui/PageLoader'
import { formatDate, formatPrice, productImage, resolveMediaUrl, statusColor } from '@/lib/utils'

const flow = ['pending', 'processing', 'shipped', 'delivered']

export default function OrderTracking() {
  const { id } = useParams()
  const { isAuthenticated } = useAuth()
  const [orderId, setOrderId] = useState(id ?? '')
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(Boolean(id))
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    const call = isAuthenticated ? orderApi.get(id) : orderApi.track(id)
    void call
      .then((res) => setOrder(res.order))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id, isAuthenticated])

  const lookup = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!orderId.trim()) {
      toast.error('Enter your order number')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = isAuthenticated ? await orderApi.get(orderId.trim()) : await orderApi.track(orderId.trim())
      setOrder(res.order)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order not found')
      setOrder(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container-shell py-10 sm:py-14">
      <Breadcrumbs items={[{ label: 'Track order' }]} />
      <div className="mt-9 max-w-2xl">
        <p className="eyebrow">Delivery status</p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl">Track your order.</h1>
        <p className="mt-4 text-sm leading-7 text-muted">Enter the order number from your confirmation email to follow its journey.</p>
        <form onSubmit={lookup} className="mt-7 flex flex-wrap gap-3">
          <input value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="e.g. 684f2a13b9e7" className="input flex-1" />
          <button className="btn-primary" type="submit" disabled={loading}>
            <Search size={16} /> Track
          </button>
        </form>
      </div>

      {loading && <div className="mt-12"><PageLoader label="Locating your order" /></div>}
      {!loading && error && (
        <div className="mt-12">
          <EmptyState title="Order not found" description={error} onAction={() => { setError(null); setOrderId('') }} actionLabel="Try another number" />
        </div>
      )}
      {!loading && !error && !order && id && (
        <div className="mt-12"><EmptyState icon={Package} title="No order details" description="We could not find this order." actionLabel="View my orders" actionTo="/orders" /></div>
      )}

      {!loading && order && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-12 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            <div className="card p-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-muted">Order number</p>
                  <p className="mt-1 font-display text-2xl">{order.orderNumber || order._id.slice(-8).toUpperCase()}</p>
                  <p className="mt-1 text-xs text-muted">Placed {formatDate(order.createdAt, { dateStyle: 'long', timeStyle: 'short' })}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${statusColor(order.status)}`}>{order.status}</span>
              </div>

              <div className="mt-10 grid grid-cols-4 gap-2">
                {flow.map((step, index) => {
                  const completed = order.status === 'cancelled' || order.status === 'refunded'
                    ? false
                    : flow.indexOf(order.status) >= index
                  return (
                    <div key={step} className="text-center">
                      <div className={`mx-auto grid h-10 w-10 place-items-center rounded-full border-2 transition ${completed ? 'border-champagne-500 bg-champagne-500 text-white' : 'border-black/10 text-muted dark:border-white/15'}`}>
                        {completed ? <Check size={17} /> : <span className="text-xs font-bold">{index + 1}</span>}
                      </div>
                      <p className="mt-2 text-[10px] font-semibold capitalize sm:text-xs">{step}</p>
                    </div>
                  )
                })}
              </div>
              <div className="relative mt-4 h-1 rounded-full bg-black/[.06] dark:bg-white/10">
                <motion.div
                  className="absolute inset-y-0 left-0 rounded-full bg-champagne-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(0, flow.indexOf(order.status) + 1) * 25}%` }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                />
              </div>

              {order.status === 'cancelled' || order.status === 'refunded' ? (
                <div className="mt-8 rounded-2xl bg-rose-500/10 p-4 text-sm text-rose-600 dark:text-rose-400">This order was {order.status}. Contact our concierge for assistance.</div>
              ) : null}
            </div>

            <div className="card p-7">
              <h2 className="font-display text-2xl">Journey</h2>
              <div className="mt-6 space-y-0">
                {(order.timeline?.length ? order.timeline : [{ status: order.status, label: 'Order placed', note: 'We have received your order', date: order.createdAt }]).map((event, i) => (
                  <div key={`${event.status}-${i}`} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-champagne-100 text-champagne-700 dark:bg-champagne-300/15 dark:text-champagne-200">
                        {i === 0 ? <Package size={14} /> : <Truck size={14} />}
                      </span>
                      {i < (order.timeline?.length ?? 1) - 1 && <span className="my-1 w-px flex-1 bg-black/10 dark:bg-white/15" />}
                    </div>
                    <div className="pb-7">
                      <p className="text-sm font-bold capitalize">{event.label || event.status}</p>
                      {event.note && <p className="mt-1 text-xs text-muted">{event.note}</p>}
                      <p className="mt-1 text-[11px] text-muted">{formatDate(event.date || event.at, { dateStyle: 'medium', timeStyle: 'short' })}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="card p-7">
              <h2 className="font-display text-xl">Items</h2>
              <div className="mt-5 space-y-4">
                {order.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <img src={item.image ? resolveMediaUrl(item.image) : productImage(item.product as never)} alt="" className="h-14 w-14 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold">{item.name}</p>
                      <p className="text-[11px] text-muted">Qty {item.quantity}</p>
                    </div>
                    <p className="text-xs font-bold">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>
              <div className="divider my-5" />
              <div className="flex items-center justify-between font-bold">
                <span>Total</span><span className="font-display text-xl">{formatPrice(order.total)}</span>
              </div>
            </div>

            <div className="card p-7">
              <h2 className="flex items-center gap-2 font-display text-xl"><MapPin size={17} className="text-champagne-600" /> Delivery address</h2>
              <p className="mt-4 text-sm leading-6 text-muted">
                {order.shippingAddress.fullName}<br />
                {order.shippingAddress.street}<br />
                {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}<br />
                {order.shippingAddress.country}
              </p>
              {order.payment?.transactionId && (
                <div className="mt-5 border-t border-black/[.06] pt-4 dark:border-white/10">
                  <p className="text-[10px] uppercase tracking-wider text-muted">Test transaction</p>
                  <p className="mt-1 text-xs font-semibold">{order.payment.transactionId}</p>
                </div>
              )}
              <Badge tone="green" className="mt-4">{order.paymentMethod === 'card' ? 'Card · test mode' : 'Cash on delivery'}</Badge>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
