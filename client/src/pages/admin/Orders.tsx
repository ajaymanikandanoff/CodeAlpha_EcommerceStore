import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Eye, Search, Truck } from 'lucide-react'
import toast from 'react-hot-toast'
import { orderApi } from '@/lib/api'
import type { Order, OrderStatus } from '@/types'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Pagination } from '@/components/ui/Pagination'
import { Skeleton } from '@/components/ui/Skeleton'
import { formatDate, formatPrice, productImage, statusColor } from '@/lib/utils'

const statuses: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded']

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Order | null>(null)
  const [updating, setUpdating] = useState(false)

  const load = () => {
    setLoading(true)
    void orderApi.adminList({ page, limit: 10, status: status || undefined, q: search || undefined })
      .then((res) => {
        setOrders(res.items ?? [])
        setPages(res.pages ?? 1)
      })
      .catch((err: Error) => toast.error(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    const timer = window.setTimeout(load, search ? 300 : 0)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status, search])

  const updateStatus = async (nextStatus: OrderStatus) => {
    if (!selected) return
    setUpdating(true)
    try {
      const { order } = await orderApi.updateStatus(selected._id, nextStatus)
      setSelected(order)
      setOrders((current) => current.map((item) => item._id === order._id ? order : item))
      toast.success(`Order marked ${nextStatus}`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update order')
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="space-y-7">
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-champagne-300">Fulfilment</p>
        <h2 className="mt-2 font-display text-3xl text-white">Order management</h2>
        <p className="mt-1 text-sm text-white/40">Review orders and keep customers informed at every stage.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-white/[.03] p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="Search order number or customer…" className="w-full rounded-full border border-white/10 bg-white/[.04] py-2.5 pl-11 pr-4 text-xs text-white outline-none placeholder:text-white/30 focus:border-champagne-300" />
        </div>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} className="rounded-full border border-white/10 bg-[#121922] px-4 py-2.5 text-xs text-white outline-none focus:border-champagne-300">
          <option value="">All statuses</option>
          {statuses.map((item) => <option key={item} value={item} className="capitalize">{item}</option>)}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[.03]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[.02] text-[10px] uppercase tracking-[0.14em] text-white/35">
                <th className="p-4 font-semibold">Order</th>
                <th className="p-4 font-semibold">Customer</th>
                <th className="p-4 font-semibold">Date</th>
                <th className="p-4 font-semibold">Items</th>
                <th className="p-4 font-semibold">Total</th>
                <th className="p-4 font-semibold">Payment</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[.06]">
              {loading ? Array.from({ length: 6 }).map((_, i) => <tr key={i}><td colSpan={8} className="p-4"><Skeleton className="h-12 w-full" /></td></tr>) : orders.map((order, i) => {
                const customer = typeof order.user === 'object' ? order.user : null
                return (
                  <motion.tr key={order._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="text-xs text-white/70 transition hover:bg-white/[.02]">
                    <td className="p-4 font-semibold text-white">#{(order.orderNumber || order._id).slice(-8).toUpperCase()}</td>
                    <td className="p-4">
                      <p className="font-semibold text-white">{customer?.name || 'Customer'}</p>
                      <p className="mt-0.5 text-[11px] text-white/35">{customer?.email || '—'}</p>
                    </td>
                    <td className="p-4 text-white/45">{formatDate(order.createdAt)}</td>
                    <td className="p-4">{order.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
                    <td className="p-4 font-semibold text-white">{formatPrice(order.total)}</td>
                    <td className="p-4"><Badge tone={order.payment?.status === 'paid' ? 'green' : 'gold'}>{order.payment?.status || order.paymentMethod}</Badge></td>
                    <td className="p-4"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${statusColor(order.status)}`}>{order.status}</span></td>
                    <td className="p-4 text-right">
                      <button onClick={() => setSelected(order)} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-semibold text-champagne-200 transition hover:bg-white/10"><Eye size={14} /> Details</button>
                    </td>
                  </motion.tr>
                )
              })}
              {!loading && !orders.length && <tr><td colSpan={8} className="p-12 text-center text-xs text-white/40">No orders found</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="border-t border-white/10 p-4">
          <Pagination page={page} pages={pages} onChange={setPage} />
        </div>
      </div>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Order details" size="lg">
        {selected && (
          <div className="text-[var(--text)]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-muted">Order number</p>
                <p className="mt-1 font-display text-2xl">#{(selected.orderNumber || selected._id).slice(-8).toUpperCase()}</p>
                <p className="mt-1 text-xs text-muted">{formatDate(selected.createdAt, { dateStyle: 'long', timeStyle: 'short' })}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${statusColor(selected.status)}`}>{selected.status}</span>
            </div>

            <div className="mt-7 rounded-2xl surface-muted p-4">
              <p className="label">Update status</p>
              <div className="flex flex-wrap gap-2">
                {statuses.map((item) => (
                  <button
                    key={item}
                    disabled={updating || selected.status === item}
                    onClick={() => void updateStatus(item)}
                    className={`rounded-full px-4 py-2 text-[11px] font-semibold capitalize transition ${selected.status === item ? 'bg-champagne-500 text-white' : 'surface hover:text-champagne-600'}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-7 grid gap-6 sm:grid-cols-2">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted">Items</h4>
                <div className="mt-3 space-y-3">
                  {selected.items.map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <img src={item.image || productImage(item.product as never)} alt="" className="h-12 w-12 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold">{item.name}</p>
                        <p className="text-[11px] text-muted">Qty {item.quantity}</p>
                      </div>
                      <p className="text-xs font-bold">{formatPrice(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted">Delivery</h4>
                <p className="mt-3 text-xs leading-6 text-muted">
                  {selected.shippingAddress.fullName}<br />
                  {selected.shippingAddress.street}<br />
                  {selected.shippingAddress.city}, {selected.shippingAddress.state} {selected.shippingAddress.postalCode}<br />
                  {selected.shippingAddress.country}<br />
                  {selected.shippingAddress.phone}
                </p>
                <div className="divider my-4" />
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatPrice(selected.subtotal)}</span></div>
                  {Boolean(selected.discount) && <div className="flex justify-between text-emerald-600"><span>Discount</span><span>-{formatPrice(selected.discount || 0)}</span></div>}
                  <div className="flex justify-between"><span className="text-muted">Shipping</span><span>{formatPrice(selected.shipping || 0)}</span></div>
                  <div className="flex justify-between"><span className="text-muted">Tax</span><span>{formatPrice(selected.tax || 0)}</span></div>
                  <div className="flex justify-between border-t border-black/[.07] pt-2 text-sm font-bold dark:border-white/10"><span>Total</span><span>{formatPrice(selected.total)}</span></div>
                </div>
              </div>
            </div>

            <div className="mt-7 rounded-2xl surface-muted p-4">
              <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted"><Truck size={14} /> Timeline</h4>
              <div className="mt-3 space-y-2">
                {(selected.timeline ?? []).map((event, i) => (
                  <div key={i} className="flex justify-between gap-4 text-xs">
                    <span className="capitalize">{event.label || event.status}{event.note && <span className="text-muted"> — {event.note}</span>}</span>
                    <span className="shrink-0 text-muted">{formatDate(event.date || event.at)}</span>
                  </div>
                ))}
                {!selected.timeline?.length && <p className="text-xs text-muted">No timeline events recorded.</p>}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
