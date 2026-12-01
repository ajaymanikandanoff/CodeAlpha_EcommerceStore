import axios, { AxiosError, type AxiosRequestConfig } from 'axios'

const API_URL = import.meta.env.VITE_API_URL || '/api'

export const TOKEN_KEY = 'aurelia.token'

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

interface ApiErrorResponse {
  message?: string
  error?: string
  errors?: unknown
}

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    const data = error.response?.data
    const message = data?.message || data?.error || error.message || 'Request failed'
    const normalized = new Error(message) as Error & { status?: number; data?: unknown }
    normalized.status = error.response?.status
    normalized.data = data?.errors
    return Promise.reject(normalized)
  },
)

async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await api.request<T>(config)
  return response.data
}

export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    request<{ token: string; user: import('@/types').User }>({ method: 'POST', url: '/auth/register', data }),
  login: (data: { email: string; password: string }) =>
    request<{ token: string; user: import('@/types').User }>({ method: 'POST', url: '/auth/login', data }),
  me: () => request<{ user: import('@/types').User }>({ url: '/auth/me' }),
  updateProfile: (data: Partial<Pick<import('@/types').User, 'name' | 'email' | 'phone' | 'avatar'>>) =>
    request<{ user: import('@/types').User }>({ method: 'PUT', url: '/auth/profile', data }),
  updatePassword: (data: { currentPassword: string; newPassword: string }) =>
    request<{ success: boolean }>({ method: 'PUT', url: '/auth/password', data }),
}

export const productApi = {
  list: (params: import('@/types').ProductQuery = {}) =>
    request<import('@/types').Paginated<import('@/types').Product>>({ url: '/products', params }),
  suggestions: (q: string) =>
    request<{ items: import('@/types').Product[] }>({ url: '/products/suggestions', params: { q } }),
  getBySlug: (slug: string) => request<import('@/types').Product>({ url: `/products/${slug}` }),
  related: (id: string) => request<{ items: import('@/types').Product[] }>({ url: `/products/${id}/related` }),
  reviews: (id: string, params = {}) =>
    request<import('@/types').Paginated<import('@/types').Review>>({ url: `/products/${id}/reviews`, params }),
  createReview: (id: string, data: { rating: number; title: string; comment: string }) =>
    request<{ review: import('@/types').Review }>({ method: 'POST', url: `/products/${id}/reviews`, data }),
  deleteReview: (reviewId: string) => request<{ success: boolean }>({ method: 'DELETE', url: `/reviews/${reviewId}` }),
  create: (data: Partial<import('@/types').Product>) =>
    request<{ product: import('@/types').Product }>({ method: 'POST', url: '/products', data }),
  update: (id: string, data: Partial<import('@/types').Product>) =>
    request<{ product: import('@/types').Product }>({ method: 'PUT', url: `/products/${id}`, data }),
  remove: (id: string) => request<{ success: boolean }>({ method: 'DELETE', url: `/products/${id}` }),
}

export const categoryApi = {
  list: () => request<{ items: import('@/types').Category[] }>({ url: '/categories' }),
  create: (data: Partial<import('@/types').Category>) => request<{ category: import('@/types').Category }>({ method: 'POST', url: '/categories', data }),
  update: (id: string, data: Partial<import('@/types').Category>) => request<{ category: import('@/types').Category }>({ method: 'PUT', url: `/categories/${id}`, data }),
  remove: (id: string) => request<{ success: boolean }>({ method: 'DELETE', url: `/categories/${id}` }),
}

export const cartApi = {
  get: () => request<import('@/types').Cart>({ url: '/cart' }),
  add: (productId: string, quantity = 1) => request<import('@/types').Cart>({ method: 'POST', url: '/cart', data: { productId, quantity } }),
  update: (productId: string, quantity: number) => request<import('@/types').Cart>({ method: 'PUT', url: `/cart/${productId}`, data: { quantity } }),
  remove: (productId: string) => request<import('@/types').Cart>({ method: 'DELETE', url: `/cart/${productId}` }),
  clear: () => request<import('@/types').Cart>({ method: 'DELETE', url: '/cart' }),
}

export const wishlistApi = {
  get: () => request<{ items: import('@/types').Product[] }>({ url: '/wishlist' }),
  toggle: (productId: string) =>
    request<{ items: string[]; added: boolean }>({ method: 'POST', url: `/wishlist/${productId}` }),
  remove: (productId: string) => request<{ items: string[] }>({ method: 'DELETE', url: `/wishlist/${productId}` }),
}

export const couponApi = {
  validate: (code: string, subtotal: number) =>
    request<{ coupon: import('@/types').Coupon; discount: number; total: number }>({
      method: 'POST',
      url: '/coupons/validate',
      data: { code, subtotal },
    }),
  list: () => request<{ items: import('@/types').Coupon[] }>({ url: '/coupons' }),
  create: (data: Partial<import('@/types').Coupon>) => request<{ coupon: import('@/types').Coupon }>({ method: 'POST', url: '/coupons', data }),
  update: (id: string, data: Partial<import('@/types').Coupon>) => request<{ coupon: import('@/types').Coupon }>({ method: 'PUT', url: `/coupons/${id}`, data }),
  remove: (id: string) => request<{ success: boolean }>({ method: 'DELETE', url: `/coupons/${id}` }),
}

export const orderApi = {
  create: (data: import('@/types').CheckoutPayload) =>
    request<{ order: import('@/types').Order }>({ method: 'POST', url: '/orders', data }),
  mine: (params: { page?: number; limit?: number; status?: string } = {}) =>
    request<import('@/types').Paginated<import('@/types').Order>>({ url: '/orders', params }),
  get: (id: string) => request<{ order: import('@/types').Order }>({ url: `/orders/${id}` }),
  track: (id: string) => request<{ order: import('@/types').Order }>({ url: `/orders/${id}/track` }),
  updateStatus: (id: string, status: string, note?: string) =>
    request<{ order: import('@/types').Order }>({ method: 'PUT', url: `/orders/${id}/status`, data: { status, note } }),
  adminList: (params: Record<string, unknown> = {}) =>
    request<import('@/types').Paginated<import('@/types').Order>>({ url: '/admin/orders', params }),
}

export const adminApi = {
  stats: () => request<import('@/types').AdminStats>({ url: '/admin/stats' }),
  users: (params = {}) => request<import('@/types').Paginated<import('@/types').User>>({ url: '/users', params }),
  updateUser: (id: string, data: { role?: string; isBlocked?: boolean }) =>
    request<{ user: import('@/types').User }>({ method: 'PUT', url: `/users/${id}`, data }),
  deleteUser: (id: string) => request<{ success: boolean }>({ method: 'DELETE', url: `/users/${id}` }),
  inventory: (params = {}) => request<import('@/types').Paginated<import('@/types').Product>>({ url: '/admin/inventory', params }),
  upload: async (file: File) => {
    const form = new FormData()
    form.append('image', file)
    return request<{ url: string }>({
      method: 'POST',
      url: '/upload',
      data: form,
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

export default api
