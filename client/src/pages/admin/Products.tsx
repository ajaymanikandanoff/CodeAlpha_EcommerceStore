import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ImagePlus, Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { adminApi, categoryApi, productApi } from '@/lib/api'
import type { Category, Product } from '@/types'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Pagination } from '@/components/ui/Pagination'
import { Skeleton } from '@/components/ui/Skeleton'
import { formatPrice, productImage, slugify } from '@/lib/utils'

const emptyForm = {
  name: '',
  slug: '',
  shortDescription: '',
  description: '',
  price: '',
  compareAtPrice: '',
  category: '',
  brand: '',
  stock: '10',
  badge: '',
  images: '',
  features: '',
  isFeatured: false,
  isActive: true,
}

type FormState = typeof emptyForm

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [editing, setEditing] = useState<Product | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<Product | null>(null)
  const [uploading, setUploading] = useState(false)

  const load = () => {
    setLoading(true)
    void adminApi.inventory({ page, limit: 10, q: search }).then((res) => {
      setProducts(res.items ?? [])
      setPages(res.pages ?? 1)
    }).catch((err: Error) => toast.error(err.message)).finally(() => setLoading(false))
  }

  useEffect(() => {
    void categoryApi.list().then((res) => {
      setCategories(res.items ?? [])
      setForm((current) => ({ ...current, category: current.category || res.items?.[0]?._id || '' }))
    }).catch(() => undefined)
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(load, search ? 300 : 0)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyForm, category: categories[0]?._id || '' })
    setModalOpen(true)
  }

  const openEdit = (product: Product) => {
    setEditing(product)
    setForm({
      name: product.name,
      slug: product.slug,
      shortDescription: product.shortDescription || '',
      description: product.description || '',
      price: String(product.price),
      compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : '',
      category: typeof product.category === 'object' ? product.category._id : product.category,
      brand: product.brand || '',
      stock: String(product.stock),
      badge: product.badge || '',
      images: (product.images || []).join('\n'),
      features: (product.features || []).join('\n'),
      isFeatured: Boolean(product.isFeatured),
      isActive: product.isActive !== false,
    })
    setModalOpen(true)
  }

  const set = (key: keyof FormState, value: string | boolean) => setForm((current) => ({ ...current, [key]: value }))

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!form.name.trim() || !form.price || !form.category) {
      toast.error('Name, price and category are required')
      return
    }
    setSaving(true)
    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || slugify(form.name),
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : undefined,
      category: form.category,
      brand: form.brand.trim(),
      stock: Number(form.stock),
      badge: form.badge.trim(),
      images: form.images.split('\n').map((line) => line.trim()).filter(Boolean),
      features: form.features.split('\n').map((line) => line.trim()).filter(Boolean),
      isFeatured: form.isFeatured,
      isActive: form.isActive,
    }
    try {
      if (editing) await productApi.update(editing._id, payload)
      else await productApi.create(payload)
      toast.success(editing ? 'Product updated' : 'Product created')
      setModalOpen(false)
      load()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save product')
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleting) return
    try {
      await productApi.remove(deleting._id)
      toast.success('Product removed')
      setDeleting(null)
      load()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not remove product')
    }
  }

  const upload = async (file?: File) => {
    if (!file) return
    setUploading(true)
    try {
      const res = await adminApi.upload(file)
      set('images', form.images ? `${form.images}\n${res.url}` : res.url)
      toast.success('Image uploaded')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-champagne-300">Catalogue</p>
          <h2 className="mt-2 font-display text-3xl text-white">Product management</h2>
          <p className="mt-1 text-sm text-white/40">Create, edit and manage every object in the collection.</p>
        </div>
        <button onClick={openCreate} className="btn-primary !bg-champagne-300 !text-ink-950 hover:!bg-white"><Plus size={16} /> New product</button>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-white/[.03] p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="Search products…" className="w-full rounded-full border border-white/10 bg-white/[.04] py-2.5 pl-11 pr-4 text-xs text-white outline-none placeholder:text-white/30 focus:border-champagne-300" />
        </div>
        <span className="text-xs text-white/40">{products.length} on this page</span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[.03]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[.02] text-[10px] uppercase tracking-[0.14em] text-white/35">
                <th className="p-4 font-semibold">Product</th>
                <th className="p-4 font-semibold">Category</th>
                <th className="p-4 font-semibold">Price</th>
                <th className="p-4 font-semibold">Stock</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[.06]">
              {loading ? Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}><td colSpan={6} className="p-4"><Skeleton className="h-12 w-full" /></td></tr>
              )) : products.map((product, i) => (
                <motion.tr key={product._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="text-xs text-white/70 transition hover:bg-white/[.02]">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img src={productImage(product)} alt="" className="h-11 w-11 rounded-lg object-cover" />
                      <div className="min-w-0 max-w-[240px]">
                        <p className="truncate font-semibold text-white">{product.name}</p>
                        <p className="truncate text-[11px] text-white/35">{product.brand || product.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 capitalize">{typeof product.category === 'object' ? product.category.name : '—'}</td>
                  <td className="p-4 font-semibold text-white">{formatPrice(product.price)}</td>
                  <td className="p-4">
                    <span className={product.stock <= 5 ? 'font-semibold text-amber-300' : ''}>{product.stock}</span>
                  </td>
                  <td className="p-4">
                    <Badge tone={product.isActive === false ? 'red' : 'green'}>{product.isActive === false ? 'Hidden' : 'Active'}</Badge>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => openEdit(product)} className="grid h-9 w-9 place-items-center rounded-lg text-white/45 transition hover:bg-white/10 hover:text-white" aria-label="Edit product"><Pencil size={15} /></button>
                      <button onClick={() => setDeleting(product)} className="grid h-9 w-9 place-items-center rounded-lg text-white/45 transition hover:bg-rose-500/15 hover:text-rose-300" aria-label="Delete product"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {!loading && !products.length && <tr><td colSpan={6} className="p-12 text-center text-xs text-white/40">No products found</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="border-t border-white/10 p-4">
          <Pagination page={page} pages={pages} onChange={setPage} />
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit product' : 'Create product'} size="lg">
        <form onSubmit={save} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Product name</label>
              <input className="input" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Aurelia Studio Headphones" />
            </div>
            <div>
              <label className="label">Slug</label>
              <input className="input" value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder="auto-generated" />
            </div>
            <div>
              <label className="label">Price</label>
              <input type="number" min={0} className="input" value={form.price} onChange={(e) => set('price', e.target.value)} />
            </div>
            <div>
              <label className="label">Compare-at price</label>
              <input type="number" min={0} className="input" value={form.compareAtPrice} onChange={(e) => set('compareAtPrice', e.target.value)} placeholder="Optional" />
            </div>
            <div>
              <label className="label">Category</label>
              <select className="input" value={form.category} onChange={(e) => set('category', e.target.value)}>
                {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Brand</label>
              <input className="input" value={form.brand} onChange={(e) => set('brand', e.target.value)} placeholder="AURELIA" />
            </div>
            <div>
              <label className="label">Stock</label>
              <input type="number" min={0} className="input" value={form.stock} onChange={(e) => set('stock', e.target.value)} />
            </div>
            <div>
              <label className="label">Badge</label>
              <input className="input" value={form.badge} onChange={(e) => set('badge', e.target.value)} placeholder="e.g. New, Bestseller" />
            </div>
          </div>

          <div>
            <label className="label">Short description</label>
            <input className="input" value={form.shortDescription} onChange={(e) => set('shortDescription', e.target.value)} placeholder="A single-line summary" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input min-h-24 resize-none" value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Tell the story of this piece…" />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="label !mb-0">Images (one URL per line)</label>
              <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-champagne-600 dark:text-champagne-300">
                <ImagePlus size={14} /> {uploading ? 'Uploading…' : 'Upload'}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => void upload(e.target.files?.[0])} />
              </label>
            </div>
            <textarea className="input min-h-20 resize-none font-mono !text-[11px]" value={form.images} onChange={(e) => set('images', e.target.value)} placeholder="https://images.unsplash.com/…" />
          </div>

          <div>
            <label className="label">Features (one per line)</label>
            <textarea className="input min-h-20 resize-none" value={form.features} onChange={(e) => set('features', e.target.value)} placeholder={"Exceptional sound\nAll-day comfort"} />
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input type="checkbox" checked={form.isFeatured} onChange={(e) => set('isFeatured', e.target.checked)} className="accent-champagne-500" /> Featured on homepage
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input type="checkbox" checked={form.isActive} onChange={(e) => set('isActive', e.target.checked)} className="accent-champagne-500" /> Visible in store
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-black/[.07] pt-5 dark:border-white/10">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary"><X size={15} /> Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary"><Upload size={15} /> {saving ? 'Saving…' : editing ? 'Save changes' : 'Create product'}</button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Remove product" size="sm">
        <p className="text-sm leading-6 text-muted">
          Are you sure you want to remove <strong className="text-[var(--text)]">{deleting?.name}</strong>? This action cannot be undone.
        </p>
        <div className="mt-7 flex justify-end gap-3">
          <button onClick={() => setDeleting(null)} className="btn-secondary">Cancel</button>
          <button onClick={() => void confirmDelete()} className="btn bg-rose-500 text-white hover:bg-rose-600">Delete product</button>
        </div>
      </Modal>
    </div>
  )
}
