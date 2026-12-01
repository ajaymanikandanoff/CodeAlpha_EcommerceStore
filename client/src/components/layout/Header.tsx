import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  Search,
  ShoppingBag,
  Sun,
  UserRound,
  X,
} from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useShop } from '@/context/ShopContext'
import { useTheme } from '@/context/ThemeContext'
import { productApi } from '@/lib/api'
import { cn, formatPrice, productImage } from '@/lib/utils'
import type { Product } from '@/types'

const links = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Categories', to: '/categories' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

export function Header() {
  const { user, logout, isAdmin } = useAuth()
  const { cartCount, wishlist } = useShop()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<Product[]>([])
  const [searchOpen, setSearchOpen] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onPointer = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) setSearchOpen(false)
      setAccountOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    return () => document.removeEventListener('mousedown', onPointer)
  }, [])

  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([])
      return
    }
    const timer = window.setTimeout(() => {
      void productApi.suggestions(query.trim()).then((res) => setSuggestions(res.items ?? [])).catch(() => setSuggestions([]))
    }, 260)
    return () => window.clearTimeout(timer)
  }, [query])

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault()
    if (!query.trim()) return
    setSearchOpen(false)
    navigate(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <>
      <div className="bg-ink-950 py-2 text-center text-[10px] font-semibold uppercase tracking-[0.22em] text-white/70">
        <span className="text-champagne-300">Complimentary delivery</span> on orders over $150 — curated for the considered life
      </div>
      <header className="sticky top-0 z-50 border-b border-black/[.06] bg-[var(--page)]/85 backdrop-blur-xl dark:border-white/[.08]">
        <div className="container-shell flex h-[74px] items-center gap-6">
          <button className="grid h-10 w-10 place-items-center rounded-full lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu size={21} />
          </button>

          <Link to="/" className="group flex shrink-0 items-center gap-2.5" aria-label="AURELIA home">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink-950 font-display text-base text-champagne-300 dark:bg-champagne-300 dark:text-ink-950">A</span>
            <span className="hidden text-lg font-extrabold tracking-[0.28em] sm:block">AURELIA</span>
          </Link>

          <nav className="ml-4 hidden items-center gap-7 lg:flex">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  cn('link-underline text-[13px] font-semibold transition-colors', isActive ? 'text-champagne-600 dark:text-champagne-300' : 'text-muted hover:text-[var(--text)]')
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div ref={searchRef} className="relative ml-auto hidden w-full max-w-[300px] md:block">
            <form onSubmit={submitSearch}>
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={16} />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setSearchOpen(true)
                }}
                onFocus={() => setSearchOpen(true)}
                placeholder="Search the collection"
                aria-label="Search products"
                className="w-full rounded-full border border-black/10 bg-white/60 py-2.5 pl-11 pr-4 text-xs outline-none transition focus:border-champagne-400 focus:bg-white dark:border-white/10 dark:bg-white/[.04] dark:focus:bg-white/[.07]"
              />
            </form>
            <AnimatePresence>
              {searchOpen && query.trim().length >= 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="absolute left-0 right-0 top-[calc(100%+10px)] overflow-hidden rounded-2xl border border-black/[.07] surface p-2 shadow-lift dark:border-white/10"
                >
                  {suggestions.length ? (
                    suggestions.slice(0, 5).map((product) => (
                      <button
                        key={product._id}
                        onClick={() => {
                          setSearchOpen(false)
                          navigate(`/product/${product.slug}`)
                        }}
                        className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-black/[.04] dark:hover:bg-white/[.06]"
                      >
                        <img src={productImage(product)} alt="" className="h-11 w-11 rounded-lg object-cover" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-semibold">{product.name}</span>
                          <span className="text-[11px] text-muted">{formatPrice(product.price)}</span>
                        </span>
                      </button>
                    ))
                  ) : (
                    <p className="px-3 py-4 text-center text-xs text-muted">No suggestions found</p>
                  )}
                  <button onClick={submitSearch} className="mt-1 w-full rounded-xl bg-ink-950 py-2.5 text-[11px] font-bold uppercase tracking-wider text-white dark:bg-champagne-300 dark:text-ink-950">
                    See all results
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <button onClick={() => navigate('/search')} className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-black/5 md:hidden" aria-label="Search">
              <Search size={19} />
            </button>
            <button onClick={toggleTheme} className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-black/5 dark:hover:bg-white/10" aria-label="Toggle theme">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={theme} initial={{ opacity: 0, rotate: -40 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: 40 }}>
                  {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                </motion.span>
              </AnimatePresence>
            </button>

            <div className="relative">
              <button
                onClick={() => setAccountOpen((v) => !v)}
                className="flex h-10 items-center gap-1 rounded-full px-2 transition hover:bg-black/5 dark:hover:bg-white/10"
                aria-label="Account menu"
              >
                <UserRound size={19} />
                <ChevronDown size={13} className="hidden text-muted sm:block" />
              </button>
              <AnimatePresence>
                {accountOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.98 }}
                    className="absolute right-0 top-[calc(100%+12px)] w-56 rounded-2xl border border-black/[.07] surface p-2 shadow-lift dark:border-white/10"
                  >
                    {user ? (
                      <>
                        <div className="border-b border-black/[.06] px-3 py-2.5 dark:border-white/10">
                          <p className="truncate text-xs font-bold">{user.name}</p>
                          <p className="truncate text-[11px] text-muted">{user.email}</p>
                        </div>
                        <MenuItem to="/profile" icon={UserRound} label="My profile" />
                        <MenuItem to="/orders" icon={Package} label="My orders" />
                        <MenuItem to="/wishlist" icon={Heart} label="Wishlist" />
                        {isAdmin && <MenuItem to="/admin" icon={LayoutDashboard} label="Admin studio" />}
                        <button
                          onClick={logout}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-rose-500 transition hover:bg-rose-500/10"
                        >
                          <LogOut size={15} /> Sign out
                        </button>
                      </>
                    ) : (
                      <>
                        <MenuItem to="/login" icon={UserRound} label="Sign in" />
                        <MenuItem to="/register" icon={UserRound} label="Create account" />
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link to="/wishlist" className="relative grid h-10 w-10 place-items-center rounded-full transition hover:bg-black/5 dark:hover:bg-white/10" aria-label="Wishlist">
              <Heart size={19} />
              {wishlist.length > 0 && <Count count={wishlist.length} />}
            </Link>
            <Link to="/cart" className="relative grid h-10 w-10 place-items-center rounded-full transition hover:bg-black/5 dark:hover:bg-white/10" aria-label="Shopping bag">
              <ShoppingBag size={19} />
              {cartCount > 0 && <Count count={cartCount} />}
            </Link>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div className="fixed inset-0 z-[90] bg-ink-950/60 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)}>
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-[84%] max-w-sm surface p-6"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl">AURELIA</span>
                <button onClick={() => setMobileOpen(false)} className="grid h-10 w-10 place-items-center rounded-full surface-muted" aria-label="Close menu">
                  <X size={19} />
                </button>
              </div>
              <nav className="mt-10 flex flex-col gap-1">
                {links.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) => cn('rounded-2xl px-4 py-3.5 font-display text-xl', isActive ? 'surface-muted text-champagne-600' : '')}
                  >
                    {link.label}
                  </NavLink>
                ))}
                <div className="divider my-4" />
                {user ? (
                  <>
                    <MenuItem to="/profile" icon={UserRound} label="Profile" onClick={() => setMobileOpen(false)} />
                    <MenuItem to="/orders" icon={Package} label="Orders" onClick={() => setMobileOpen(false)} />
                    {isAdmin && <MenuItem to="/admin" icon={LayoutDashboard} label="Admin studio" onClick={() => setMobileOpen(false)} />}
                    <button onClick={() => { logout(); setMobileOpen(false) }} className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-rose-500">
                      <LogOut size={16} /> Sign out
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary !px-3">Sign in</Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary !px-3">Join us</Link>
                  </div>
                )}
              </nav>
              <form onSubmit={submitSearch} className="mt-8 flex items-center gap-2 rounded-full surface-muted px-4 py-3">
                <Search size={17} />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" className="w-full bg-transparent text-sm outline-none" />
              </form>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function MenuItem({ to, icon: Icon, label, onClick }: { to: string; icon: typeof UserRound; label: string; onClick?: () => void }) {
  return (
    <Link to={to} onClick={onClick} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition hover:bg-black/[.04] dark:hover:bg-white/[.06]">
      <Icon size={15} /> {label}
    </Link>
  )
}

function Count({ count }: { count: number }) {
  return (
    <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-champagne-400 px-1 text-[10px] font-extrabold text-ink-950">
      {count > 9 ? '9+' : count}
    </span>
  )
}
