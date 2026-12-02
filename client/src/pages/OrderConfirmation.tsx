import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Check, Package } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { orderApi } from '@/lib/api'
import type { Order } from '@/types'
import { PageLoader } from '@/components/ui/PageLoader'
import { ErrorState } from '@/components/ui/States'
import { formatDate, formatPrice, productImage, resolveMediaUrl } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'

export default function OrderConfirmation() {
  const { id = '' } = useParams()
  const [order, setOrder] = useState<Order | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void orderApi.get(id).then((res) => setOrder(res.order)).catch((err: Error) => setError(err.message))
  }, [id])

  if (error) return <div className="container-shell py-16"><ErrorState title="Order unavailable" description={error} /></div>
  if (!order) return <PageLoader />

  return (
    <div className="container-shell py-16 sm:py-24">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-3xl text-center">
        <motion.div
          initial={{ scale: 0.5, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.1 }}
          className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        >
          <Check size={36} />
        </motion.div>
        <p className="eyebrow mt-8">Order confirmed</p>
        <h1 className="mt-4 font-display text-4xl sm:text-5xl">Thank you for choosing AURELIA.</h1>
        <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-muted">
          Your order has been received and is being prepared with care. A confirmation has been sent to your email address.
        </p>

        <div className="card mt-10 p-7 text-left sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Order number</p>
              <p className="mt-1 font-display text-2xl">{order.orderNumber || order._id.slice(-8).toUpperCase()}</p>
            </div>
            <div className="text-right">
              <Badge tone="gold">Confirmed</Badge>
              <p className="mt-2 text-xs text-muted">{formatDate(order.createdAt)}</p>
            </div>
          </div>
          <div className="divider my-7" />
          <div className="space-y-4">
            {order.items.map((item, i) => (
              <div key={i} className="flex items-center gap-4">
                <img src={item.image ? resolveMediaUrl(item.image) : productImage(item.product as never)} alt="" className="h-16 w-16 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{item.name}</p>
                  <p className="text-xs text-muted">Qty {item.quantity} · {formatPrice(item.price)}</p>
                </div>
                <p className="text-sm font-bold">{formatPrice(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
          <div className="divider my-7" />
          <div className="flex items-center justify-between text-lg font-bold">
            <span>Total paid</span>
            <span className="font-display text-2xl">{formatPrice(order.total)}</span>
          </div>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <Link to="/orders" className="btn-secondary">View my orders</Link>
            <Link to={`/orders/${order._id}`} className="btn-primary">Track this order <ArrowRight size={15} /></Link>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-muted">
          <Package size={15} /> Estimated delivery in 3–5 business days
        </div>
      </motion.div>
    </div>
  )
}
