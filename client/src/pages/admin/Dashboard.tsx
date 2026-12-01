import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ArrowUpRight, Boxes, CircleDollarSign, Package, ShoppingCart, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { adminApi } from '@/lib/api'
import type { AdminStats } from '@/types'
import { PageLoader } from '@/components/ui/PageLoader'
import { ErrorState } from '@/components/ui/States'
import { formatDate, formatPrice, statusColor } from '@/lib/utils'

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void adminApi.stats().then(setStats).catch((err: Error) => setError(err.message))
  }, [])

  if (error) return <ErrorState title="Studio unavailable" description={error} onRetry={() => window.location.reload()} />
  if (!stats) return <PageLoader label="Loading studio insights" />

  const cards = [
    { label: 'Total revenue', value: formatPrice(stats.totalRevenue), icon: CircleDollarSign, change: '+12.4%', tint: 'text-emerald-300', to: '/admin/orders' },
    { label: 'Orders', value: String(stats.totalOrders), icon: ShoppingCart, change: '+8.2%', tint: 'text-blue-300', to: '/admin/orders' },
    { label: 'Products', value: String(stats.totalProducts), icon: Boxes, change: `${stats.lowStockCount ?? 0} low stock`, tint: 'text-amber-300', to: '/admin/products' },
    { label: 'Customers', value: String(stats.totalUsers), icon: Users, change: '+18.1%', tint: 'text-violet-300', to: '/admin/users' },
  ]

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-champagne-300">Store overview</p>
          <h2 className="mt-2 font-display text-3xl text-white sm:text-4xl">Good to see you.</h2>
          <p className="mt-2 text-sm text-white/45">Here is what is happening across AURELIA today.</p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[.07] px-4 py-2 text-[11px] font-semibold text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> Live data
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, change, tint, to }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <Link to={to} className="group block rounded-2xl border border-white/10 bg-white/[.03] p-6 transition hover:border-champagne-300/40 hover:bg-white/[.05]">
              <div className="flex items-start justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/[.06] text-white/70"><Icon size={19} /></span>
                <ArrowUpRight size={16} className="text-white/25 transition group-hover:text-champagne-300" />
              </div>
              <p className="mt-5 text-2xl font-bold text-white">{value}</p>
              <div className="mt-1 flex items-center justify-between">
                <p className="text-xs text-white/45">{label}</p>
                <p className={`text-[11px] font-semibold ${tint}`}>{change}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="rounded-2xl border border-white/10 bg-white/[.03] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-xl text-white">Revenue over time</h3>
              <p className="mt-1 text-xs text-white/40">Monthly performance across the store</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-white/45">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-champagne-300" /> Revenue</span>
            </div>
          </div>
          <div className="mt-8 h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.salesChart?.length ? stats.salesChart : [{ month: '—', revenue: 0, orders: 0 }]} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#dbba79" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#dbba79" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.07)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,.4)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip
                  contentStyle={{ background: '#121922', border: '1px solid rgba(255,255,255,.12)', borderRadius: 14, fontSize: 12 }}
                  labelStyle={{ color: '#fff' }}
                  formatter={(value: number) => [formatPrice(value), 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#dbba79" strokeWidth={2.5} fill="url(#revenueFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[.03] p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-xl text-white">Top products</h3>
              <p className="mt-1 text-xs text-white/40">Best performers by revenue</p>
            </div>
            <Link to="/admin/products" className="text-[11px] font-semibold text-champagne-300 hover:underline">Manage</Link>
          </div>
          <div className="mt-6 space-y-5">
            {(stats.topProducts ?? []).slice(0, 5).map((product, i) => (
              <div key={product._id} className="flex items-center gap-3">
                <span className="w-4 text-xs text-white/30">{i + 1}</span>
                <img src={product.images?.[0]} alt="" className="h-10 w-10 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-white">{product.name}</p>
                  <p className="text-[11px] text-white/40">{product.sold ?? 0} sold</p>
                </div>
                <p className="text-xs font-bold text-champagne-200">{formatPrice(product.price)}</p>
              </div>
            ))}
            {!stats.topProducts?.length && <p className="py-10 text-center text-xs text-white/40">No product data yet</p>}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[.03] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl text-white">Recent orders</h3>
            <p className="mt-1 text-xs text-white/40">The latest activity in your store</p>
          </div>
          <Link to="/admin/orders" className="btn-secondary !border-white/15 !py-2 !text-xs text-white">View all orders</Link>
        </div>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-[10px] uppercase tracking-[0.14em] text-white/35">
                <th className="pb-3 font-semibold">Order</th>
                <th className="pb-3 font-semibold">Customer</th>
                <th className="pb-3 font-semibold">Date</th>
                <th className="pb-3 font-semibold">Items</th>
                <th className="pb-3 font-semibold">Total</th>
                <th className="pb-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[.06]">
              {(stats.recentOrders ?? []).slice(0, 6).map((order) => {
                const customer = typeof order.user === 'object' ? order.user : null
                return (
                  <tr key={order._id} className="text-xs text-white/70 transition hover:bg-white/[.02]">
                    <td className="py-4 font-semibold text-white">#{(order.orderNumber || order._id).slice(-8).toUpperCase()}</td>
                    <td className="py-4">{customer?.name || 'Customer'}</td>
                    <td className="py-4 text-white/45">{formatDate(order.createdAt)}</td>
                    <td className="py-4">{order.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
                    <td className="py-4 font-semibold">{formatPrice(order.total)}</td>
                    <td className="py-4"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${statusColor(order.status)}`}>{order.status}</span></td>
                  </tr>
                )
              })}
              {!stats.recentOrders?.length && <tr><td colSpan={6} className="py-10 text-center text-white/40">No orders yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {(stats.lowStockCount ?? 0) > 0 && (
        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-amber-400/25 bg-amber-400/[.07] p-5 text-sm text-amber-200">
          <Package size={20} />
          <p><strong>{stats.lowStockCount} products</strong> are running low on stock. Review inventory to avoid missing sales.</p>
          <Link to="/admin/products" className="ml-auto inline-flex items-center gap-1 font-semibold underline">Review inventory <ArrowUpRight size={14} /></Link>
        </div>
      )}
    </div>
  )
}
