import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Package } from 'lucide-react'
import { Link } from 'react-router-dom'
import { orderApi } from '@/lib/api'
import type { Order, OrderStatus } from '@/types'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Pagination } from '@/components/ui/Pagination'
import { EmptyState } from '@/components/ui/States'
import { PageLoader } from '@/components/ui/PageLoader'
import { ErrorState } from '@/components/ui/States'
import { formatDate, formatPrice, productImage, resolveMediaUrl, statusColor } from '@/lib/utils'

const statuses: Array<'all' | OrderStatus> = ['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled']

export default function OrderHistory() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)

  useEffect(() => {
    let active = true
    setLoading(true)
    orderApi
      .mine({ page, limit: 8, status: status === 'all' ? undefined : status })
      .then((res) => {
        if (!active) return
        setOrders(res.items ?? [])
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
  }, [page, status])

  return (
    <div className="container-shell py-10 sm:py-14">
      <Breadcrumbs items={[{ label: 'My orders' }]} />
      <div className="mt-9 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="eyebrow">Your journey with us</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl">Order history</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {statuses.map((item) => (
            <button
              key={item}
              onClick={() => { setStatus(item); setPage(1) }}
              className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition ${status === item ? 'bg-ink-950 text-white dark:bg-champagne-300 dark:text-ink-950' : 'surface-muted hover:text-champagne-600'}`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10">
        {loading ? <PageLoader /> : error ? <ErrorState description={error} onRetry={() => window.location.reload()} /> : orders.length === 0 ? (
          <EmptyState icon={Package} title="No orders here yet" description="When you place an order, its full history will live here." actionLabel="Start shopping" actionTo="/shop" />
        ) : (
          <div className="space-y-5">
            {orders.map((order, i) => (
              <motion.div key={order._id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card p-6 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-muted">Order</p>
                    <p className="mt-1 font-display text-xl">{order.orderNumber || order._id.slice(-8).toUpperCase()}</p>
                    <p className="mt-1 text-xs text-muted">Placed {formatDate(order.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${statusColor(order.status)}`}>{order.status}</span>
                    <p className="mt-2 font-display text-xl">{formatPrice(order.total)}</p>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <div className="flex -space-x-3">
                    {order.items.slice(0, 4).map((item, idx) => (
                      <img key={idx} src={item.image ? resolveMediaUrl(item.image) : productImage(item.product as never)} alt="" className="h-11 w-11 rounded-xl border-2 border-[var(--surface)] object-cover" />
                    ))}
                  </div>
                  <p className="text-xs text-muted">{order.items.reduce((sum, item) => sum + item.quantity, 0)} items</p>
                  <Link to={`/orders/${order._id}`} className="ml-auto inline-flex items-center gap-2 text-sm font-semibold">
                    Track order <ArrowRight size={15} />
                  </Link>
                </div>
              </motion.div>
            ))}
            <Pagination page={page} pages={pages} onChange={setPage} className="pt-6" />
          </div>
        )}
      </div>
    </div>
  )
}
