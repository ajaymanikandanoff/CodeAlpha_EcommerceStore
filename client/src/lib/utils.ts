import type { Product } from '@/types'

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

export function formatPrice(value: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0)
}

export function formatDate(value?: string, options?: Intl.DateTimeFormatOptions): string {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-US', options ?? { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value))
}

const apiBaseUrl = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const apiOrigin = apiBaseUrl.endsWith('/api') ? apiBaseUrl.slice(0, -4) : apiBaseUrl

export function resolveMediaUrl(url?: string | null): string {
  if (!url) return '/placeholder.svg'
  if (url.startsWith('/uploads/') && apiOrigin) {
    return `${apiOrigin}${url}`
  }
  return url
}

export function productImage(product?: Product | null, index = 0): string {
  if (!product) return '/placeholder.svg'
  const image = product.images?.[index] ?? product.images?.[0]
  return resolveMediaUrl(image)
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function discountPercent(product: Product): number {
  if (!product.compareAtPrice || product.compareAtPrice <= product.price) return 0
  return Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
}

export function trunc(text: string | undefined, length = 120): string {
  if (!text) return ''
  return text.length > length ? `${text.slice(0, length).trim()}…` : text
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  if (typeof error === 'string') return error
  return 'Something went wrong. Please try again.'
}

export function statusColor(status: string): string {
  const map: Record<string, string> = {
    pending: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    processing: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    shipped: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    delivered: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    cancelled: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    refunded: 'bg-slate-500/10 text-slate-600 dark:text-slate-300',
    paid: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  }
  return map[status.toLowerCase()] ?? 'bg-ink-500/10 text-ink-600 dark:text-ink-300'
}

export function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}
