import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Search, ShieldCheck, Trash2, UserCheck, UserX } from 'lucide-react'
import toast from 'react-hot-toast'
import { adminApi } from '@/lib/api'
import type { User } from '@/types'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Pagination } from '@/components/ui/Pagination'
import { Skeleton } from '@/components/ui/Skeleton'
import { formatDate, initials } from '@/lib/utils'

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState<User | null>(null)

  const load = () => {
    setLoading(true)
    void adminApi.users({ page, limit: 10, q: search })
      .then((res) => { setUsers(res.items ?? []); setPages(res.pages ?? 1) })
      .catch((err: Error) => toast.error(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    const timer = window.setTimeout(load, search ? 300 : 0)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search])

  const updateUser = async (user: User, patch: { role?: string; isBlocked?: boolean }) => {
    try {
      const { user: updated } = await adminApi.updateUser(user.id || user._id || '', patch)
      setUsers((current) => current.map((item) => (item._id === updated._id || item.id === updated.id) ? updated : item))
      toast.success('Customer updated')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update customer')
    }
  }

  const confirmDelete = async () => {
    if (!deleting) return
    try {
      await adminApi.deleteUser(deleting.id || deleting._id || '')
      toast.success('Customer removed')
      setDeleting(null)
      load()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not remove customer')
    }
  }

  return (
    <div className="space-y-7">
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-champagne-300">Community</p>
        <h2 className="mt-2 font-display text-3xl text-white">Customer management</h2>
        <p className="mt-1 text-sm text-white/40">Manage roles, access and account status.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-white/[.03] p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="Search customers…" className="w-full rounded-full border border-white/10 bg-white/[.04] py-2.5 pl-11 pr-4 text-xs text-white outline-none placeholder:text-white/30 focus:border-champagne-300" />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[.03]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[.02] text-[10px] uppercase tracking-[0.14em] text-white/35">
                <th className="p-4 font-semibold">Customer</th>
                <th className="p-4 font-semibold">Joined</th>
                <th className="p-4 font-semibold">Role</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[.06]">
              {loading ? Array.from({ length: 6 }).map((_, i) => <tr key={i}><td colSpan={5} className="p-4"><Skeleton className="h-12 w-full" /></td></tr>) : users.map((user, i) => {
                const id = user.id || user._id || ''
                return (
                  <motion.tr key={id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="text-xs text-white/70 transition hover:bg-white/[.02]">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-champagne-300/15 text-[11px] font-bold text-champagne-200">{initials(user.name)}</span>
                        <div>
                          <p className="font-semibold text-white">{user.name}</p>
                          <p className="text-[11px] text-white/35">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-white/45">{formatDate(user.createdAt)}</td>
                    <td className="p-4">
                      <button onClick={() => void updateUser(user, { role: user.role === 'admin' ? 'user' : 'admin' })} className="flex items-center gap-1.5 text-[11px] font-semibold text-champagne-200 hover:underline">
                        <ShieldCheck size={14} /> {user.role}
                      </button>
                    </td>
                    <td className="p-4"><Badge tone={user.isBlocked ? 'red' : 'green'}>{user.isBlocked ? 'Blocked' : 'Active'}</Badge></td>
                    <td className="p-4">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => void updateUser(user, { isBlocked: !user.isBlocked })} className="grid h-9 w-9 place-items-center rounded-lg text-white/45 transition hover:bg-white/10 hover:text-white" aria-label="Toggle block">
                          {user.isBlocked ? <UserCheck size={15} /> : <UserX size={15} />}
                        </button>
                        <button onClick={() => setDeleting(user)} className="grid h-9 w-9 place-items-center rounded-lg text-white/45 transition hover:bg-rose-500/15 hover:text-rose-300" aria-label="Delete customer"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </motion.tr>
                )
              })}
              {!loading && !users.length && <tr><td colSpan={5} className="p-12 text-center text-xs text-white/40">No customers found</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="border-t border-white/10 p-4"><Pagination page={page} pages={pages} onChange={setPage} /></div>
      </div>

      <Modal open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Remove customer" size="sm">
        <p className="text-sm leading-6 text-muted">Remove <strong className="text-[var(--text)]">{deleting?.name}</strong> and their account data? This cannot be undone.</p>
        <div className="mt-7 flex justify-end gap-3">
          <button onClick={() => setDeleting(null)} className="btn-secondary">Cancel</button>
          <button onClick={() => void confirmDelete()} className="btn bg-rose-500 text-white hover:bg-rose-600">Remove customer</button>
        </div>
      </Modal>
    </div>
  )
}
