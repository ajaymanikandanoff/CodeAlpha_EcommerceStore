import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Heart, Lock, LogOut, Package, ShieldCheck, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useShop } from '@/context/ShopContext'
import { orderApi } from '@/lib/api'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Badge } from '@/components/ui/Badge'
import { formatDate, formatPrice, initials } from '@/lib/utils'
import type { Order } from '@/types'

type Tab = 'details' | 'password'

export default function Profile() {
  const { user, updateProfile, updatePassword, logout } = useAuth()
  const { wishlist } = useShop()
  const [tab, setTab] = useState<Tab>('details')
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [avatar, setAvatar] = useState(user?.avatar ?? '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [recentOrders, setRecentOrders] = useState<Order[]>([])
  const [totalOrders, setTotalOrders] = useState(0)

  useEffect(() => {
    void orderApi.mine({ page: 1, limit: 3 }).then((res) => {
      setRecentOrders(res.items ?? [])
      setTotalOrders(res.total ?? 0)
    }).catch(() => undefined)
  }, [])

  useEffect(() => {
    setName(user?.name ?? '')
    setEmail(user?.email ?? '')
    setPhone(user?.phone ?? '')
    setAvatar(user?.avatar ?? '')
  }, [user])

  if (!user) return null

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault()
    if (name.trim().length < 2) return
    setSaving(true)
    try {
      await updateProfile({ name: name.trim(), email: email.trim(), phone: phone.trim(), avatar: avatar.trim() || undefined })
    } catch {
      // Toast in context.
    } finally {
      setSaving(false)
    }
  }

  const savePassword = async (event: React.FormEvent) => {
    event.preventDefault()
    if (newPassword.length < 8) return
    if (newPassword !== confirmPassword) return
    setSaving(true)
    try {
      await updatePassword(currentPassword, newPassword)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch {
      // Toast in context.
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="container-shell py-10 sm:py-14">
      <Breadcrumbs items={[{ label: 'My profile' }]} />
      <div className="mt-9 flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-5">
          <div className="grid h-20 w-20 place-items-center overflow-hidden rounded-3xl bg-ink-950 font-display text-2xl text-champagne-300 dark:bg-champagne-300 dark:text-ink-950">
            {avatar ? <img src={avatar} alt="" className="h-full w-full object-cover" /> : initials(user.name)}
          </div>
          <div>
            <p className="eyebrow">My account</p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl">{user.name}</h1>
            <div className="mt-2 flex items-center gap-2">
              <Badge tone={user.role === 'admin' ? 'gold' : 'green'}>{user.role === 'admin' ? 'Studio admin' : 'AURELIA member'}</Badge>
              {user.createdAt && <span className="text-[11px] text-muted">Member since {formatDate(user.createdAt, { month: 'long', year: 'numeric' })}</span>}
            </div>
          </div>
        </div>
        {user.role === 'admin' && (
          <Link to="/admin" className="btn-secondary">Open admin studio <ArrowRight size={15} /></Link>
        )}
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        <Stat icon={Package} label="Orders" value={String(totalOrders)} to="/orders" />
        <Stat icon={Heart} label="Saved pieces" value={String(wishlist.length)} to="/wishlist" />
        <Stat icon={ShieldCheck} label="Account status" value="Verified" />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="card p-6 sm:p-8">
          <div className="flex gap-7 border-b border-black/[.07] dark:border-white/10">
            {([['details', 'Profile details', UserRound], ['password', 'Security', Lock]] as [Tab, string, typeof UserRound][]).map(([key, label, Icon]) => (
              <button key={key} onClick={() => setTab(key)} className={`relative flex items-center gap-2 pb-4 text-sm font-semibold transition ${tab === key ? 'text-[var(--text)]' : 'text-muted'}`}>
                <Icon size={16} /> {label}
                {tab === key && <motion.span layoutId="profile-tab" className="absolute inset-x-0 -bottom-px h-0.5 bg-champagne-500" />}
              </button>
            ))}
          </div>

          {tab === 'details' ? (
            <form onSubmit={saveProfile} className="mt-8 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="profile-name">Full name</label>
                  <input id="profile-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <label className="label" htmlFor="profile-email">Email address</label>
                  <input id="profile-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div>
                  <label className="label" htmlFor="profile-phone">Phone number</label>
                  <input id="profile-phone" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Add a phone number" />
                </div>
                <div>
                  <label className="label" htmlFor="profile-avatar">Avatar URL</label>
                  <input id="profile-avatar" className="input" value={avatar} onChange={(e) => setAvatar(e.target.value)} placeholder="https://…" />
                </div>
              </div>
              <button disabled={saving} className="btn-primary" type="submit">{saving ? 'Saving…' : 'Save changes'}</button>
            </form>
          ) : (
            <form onSubmit={savePassword} className="mt-8 max-w-lg space-y-5">
              <div>
                <label className="label" htmlFor="current-password">Current password</label>
                <input id="current-password" type="password" className="input" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
              </div>
              <div>
                <label className="label" htmlFor="new-password">New password</label>
                <input id="new-password" type="password" className="input" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={8} required />
              </div>
              <div>
                <label className="label" htmlFor="confirm-password">Confirm new password</label>
                <input id="confirm-password" type="password" className="input" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} minLength={8} required />
              </div>
              <button disabled={saving} className="btn-primary" type="submit">{saving ? 'Updating…' : 'Change password'}</button>
            </form>
          )}
        </div>

        <div className="space-y-6">
          <div className="card p-7">
            <h2 className="font-display text-xl">Recent orders</h2>
            <div className="mt-5 space-y-4">
              {recentOrders.length ? recentOrders.map((order) => (
                <Link key={order._id} to={`/orders/${order._id}`} className="flex items-center justify-between rounded-2xl surface-muted p-4 transition hover:border-champagne-400">
                  <div>
                    <p className="text-xs font-bold">#{(order.orderNumber || order._id).slice(-8).toUpperCase()}</p>
                    <p className="mt-1 text-[11px] text-muted">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold">{formatPrice(order.total)}</p>
                    <p className="mt-1 text-[11px] capitalize text-champagne-600 dark:text-champagne-300">{order.status}</p>
                  </div>
                </Link>
              )) : <p className="text-sm text-muted">No recent orders.</p>}
            </div>
            <Link to="/orders" className="mt-5 inline-flex items-center gap-2 text-xs font-bold">View all orders <ArrowRight size={14} /></Link>
          </div>
          <button onClick={logout} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/25 py-3.5 text-sm font-semibold text-rose-500 transition hover:bg-rose-500/10">
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </div>
    </div>
  )
}

function Stat({ icon: Icon, label, value, to }: { icon: typeof Package; label: string; value: string; to?: string }) {
  const content = (
    <div className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5">
      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-champagne-100 text-champagne-700 dark:bg-champagne-300/15 dark:text-champagne-200"><Icon size={19} /></span>
      <div>
        <p className="font-display text-xl">{value}</p>
        <p className="text-[11px] text-muted">{label}</p>
      </div>
    </div>
  )
  return to ? <Link to={to}>{content}</Link> : content
}
