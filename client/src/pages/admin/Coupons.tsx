import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Percent, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { couponApi } from '@/lib/api'
import type { Coupon } from '@/types'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { formatDate } from '@/lib/utils'

const empty = { code: '', discountType: 'percent' as 'percent' | 'fixed', value: '10', minOrder: '', maxDiscount: '', expiresAt: '', usageLimit: '', isActive: true }

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ ...empty })
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<Coupon | null>(null)

  const load = () => void couponApi.list().then((res) => setCoupons(res.items ?? [])).catch((err: Error) => toast.error(err.message))
  useEffect(load, [])

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!form.code.trim() || !form.value) return toast.error('Code and value are required')
    setSaving(true)
    try {
      await couponApi.create({
        code: form.code.trim().toUpperCase(),
        discountType: form.discountType,
        value: Number(form.value),
        minOrder: form.minOrder ? Number(form.minOrder) : undefined,
        maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : undefined,
        expiresAt: form.expiresAt || undefined,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : undefined,
        isActive: form.isActive,
      })
      toast.success('Coupon created')
      setOpen(false)
      setForm({ ...empty })
      load()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not create coupon')
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    if (!deleting) return
    try {
      await couponApi.remove(deleting._id)
      toast.success('Coupon removed')
      setDeleting(null)
      load()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not remove coupon')
    }
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-champagne-300">Promotions</p>
          <h2 className="mt-2 font-display text-3xl text-white">Coupons</h2>
          <p className="mt-1 text-sm text-white/40">Create discounts and track their use.</p>
        </div>
        <button onClick={() => setOpen(true)} className="btn-primary !bg-champagne-300 !text-ink-950 hover:!bg-white"><Plus size={16} /> New coupon</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {coupons.map((coupon, i) => (
          <motion.div key={coupon._id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="rounded-2xl border border-white/10 bg-white/[.03] p-6">
            <div className="flex items-start justify-between gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-champagne-300/15 text-champagne-200"><Percent size={19} /></span>
              <button onClick={() => setDeleting(coupon)} className="grid h-9 w-9 place-items-center rounded-lg text-white/40 transition hover:bg-rose-500/15 hover:text-rose-300" aria-label="Delete coupon"><Trash2 size={15} /></button>
            </div>
            <p className="mt-5 font-display text-2xl text-white">{coupon.code}</p>
            <p className="mt-1 text-sm text-white/50">
              {coupon.discountType === 'percent' ? `${coupon.value}% off` : `$${coupon.value} off`}
              {coupon.minOrder ? ` · min $${coupon.minOrder}` : ''}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Badge tone={coupon.isActive ? 'green' : 'red'}>{coupon.isActive ? 'Active' : 'Inactive'}</Badge>
              <span className="text-[11px] text-white/35">{coupon.usedCount ?? 0}/{coupon.usageLimit ?? '∞'} used</span>
            </div>
            <p className="mt-4 text-[11px] text-white/35">Expires {coupon.expiresAt ? formatDate(coupon.expiresAt) : 'never'}</p>
          </motion.div>
        ))}
        {!coupons.length && <div className="col-span-full rounded-2xl border border-white/10 bg-white/[.03] p-12 text-center text-sm text-white/40">No coupons yet. Create your first promotion.</div>}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create coupon" size="md">
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="label">Code</label>
            <input className="input" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="AURELIA15" required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Discount type</label>
              <select className="input" value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value as 'percent' | 'fixed' })}>
                <option value="percent">Percentage</option>
                <option value="fixed">Fixed amount</option>
              </select>
            </div>
            <div>
              <label className="label">Value</label>
              <input type="number" min={0} className="input" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} required />
            </div>
            <div>
              <label className="label">Minimum order</label>
              <input type="number" min={0} className="input" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: e.target.value })} placeholder="Optional" />
            </div>
            <div>
              <label className="label">Maximum discount</label>
              <input type="number" min={0} className="input" value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })} placeholder="Optional" />
            </div>
            <div>
              <label className="label">Usage limit</label>
              <input type="number" min={0} className="input" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} placeholder="Unlimited" />
            </div>
            <div>
              <label className="label">Expires at</label>
              <input type="date" className="input" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-champagne-500" /> Active
          </label>
          <div className="flex justify-end gap-3 border-t border-black/[.07] pt-5 dark:border-white/10">
            <button type="button" onClick={() => setOpen(false)} className="btn-secondary">Cancel</button>
            <button disabled={saving} className="btn-primary">{saving ? 'Creating…' : 'Create coupon'}</button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Remove coupon" size="sm">
        <p className="text-sm text-muted">Remove coupon <strong className="text-[var(--text)]">{deleting?.code}</strong>?</p>
        <div className="mt-7 flex justify-end gap-3">
          <button onClick={() => setDeleting(null)} className="btn-secondary">Cancel</button>
          <button onClick={() => void remove()} className="btn bg-rose-500 text-white">Delete coupon</button>
        </div>
      </Modal>
    </div>
  )
}
