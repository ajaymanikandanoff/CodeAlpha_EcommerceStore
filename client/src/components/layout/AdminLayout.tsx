import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Boxes,
  LayoutDashboard,
  Menu,
  Package,
  Percent,
  ShoppingCart,
  Users,
  X,
} from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { cn, initials } from '@/lib/utils'

const nav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Boxes },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/users', label: 'Customers', icon: Users },
  { to: '/admin/coupons', label: 'Coupons', icon: Percent },
  { to: '/shop', label: 'View store', icon: Package },
]

export function AdminLayout() {
  const { user } = useAuth()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const current = nav.find((item) => item.to === location.pathname)?.label ?? 'Studio'

  return (
    <div className="min-h-screen bg-ink-950 text-white">
      <div className="flex">
        <aside className={`fixed inset-y-0 left-0 z-50 w-[260px] border-r border-white/10 bg-[#0a0e13] p-6 transition-transform duration-300 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-champagne-300 font-display text-base text-ink-950">A</span>
              <span className="text-sm font-extrabold tracking-[0.22em]">AURELIA</span>
            </Link>
            <button className="grid h-9 w-9 place-items-center rounded-full bg-white/5 lg:hidden" onClick={() => setOpen(false)} aria-label="Close sidebar">
              <X size={16} />
            </button>
          </div>
          <p className="mt-2 pl-12 text-[10px] uppercase tracking-[0.22em] text-champagne-300">Admin Studio</p>

          <nav className="mt-12 space-y-1">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition',
                    isActive && !item.to.includes('shop') ? 'bg-champagne-300 text-ink-950' : 'text-white/55 hover:bg-white/[.06] hover:text-white',
                  )
                }
              >
                <item.icon size={17} /> {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-white/10 bg-white/[.03] p-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-champagne-300/20 text-xs font-bold text-champagne-200">
                {user ? initials(user.name) : 'AD'}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold">{user?.name}</p>
                <p className="truncate text-[10px] text-white/45">{user?.email}</p>
              </div>
            </div>
            <Link to="/" className="mt-4 flex items-center gap-2 text-[11px] font-semibold text-white/50 transition hover:text-champagne-300">
              <ArrowLeft size={13} /> Back to storefront
            </Link>
          </div>
        </aside>

        {open && <button className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setOpen(false)} aria-label="Close sidebar" />}

        <div className="min-w-0 flex-1 lg:pl-[260px]">
          <header className="sticky top-0 z-30 flex h-[72px] items-center gap-4 border-b border-white/10 bg-ink-950/90 px-5 backdrop-blur-xl sm:px-8">
            <button className="grid h-10 w-10 place-items-center rounded-full bg-white/5 lg:hidden" onClick={() => setOpen(true)} aria-label="Open sidebar">
              <Menu size={18} />
            </button>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">AURELIA / Studio</p>
              <motion.h1 key={current} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="font-display text-xl">
                {current}
              </motion.h1>
            </div>
            <div className="ml-auto flex items-center gap-3">
              <span className="hidden rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300 sm:block">
                System live
              </span>
              <Link to="/admin" className="grid h-10 w-10 place-items-center rounded-full bg-white/5 transition hover:bg-white/10" aria-label="Studio home">
                <LayoutDashboard size={17} />
              </Link>
            </div>
          </header>
          <main className="p-5 sm:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
