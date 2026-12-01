import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from '@/context/AuthContext'
import { cartApi, wishlistApi } from '@/lib/api'
import type { Cart, Product } from '@/types'
import { getErrorMessage } from '@/lib/utils'

const GUEST_CART = 'aurelia.guest.cart'
const GUEST_WISHLIST = 'aurelia.guest.wishlist'
const RECENT = 'aurelia.recent'

interface ShopContextValue {
  cart: Cart
  wishlist: Product[]
  recentlyViewed: Product[]
  cartCount: number
  loading: boolean
  addToCart: (product: Product, quantity?: number) => Promise<void>
  updateQuantity: (productId: string, quantity: number) => Promise<void>
  removeFromCart: (productId: string) => Promise<void>
  clearCart: () => Promise<void>
  toggleWishlist: (product: Product) => Promise<void>
  isWishlisted: (productId: string) => boolean
  viewProduct: (product: Product) => void
  clearRecentlyViewed: () => void
  refresh: () => Promise<void>
}

const emptyCart: Cart = { items: [], subtotal: 0, totalItems: 0 }
const ShopContext = createContext<ShopContextValue | null>(null)

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function calcCart(items: Cart['items']): Cart {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * Number(item.product?.price || 0), 0)
  return {
    items,
    subtotal: Math.round(subtotal * 100) / 100,
    totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [cart, setCart] = useState<Cart>(() => calcCart(readStorage<Cart['items']>(GUEST_CART, [])))
  const [wishlist, setWishlist] = useState<Product[]>(() => readStorage<Product[]>(GUEST_WISHLIST, []))
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>(() => readStorage<Product[]>(RECENT, []))
  const [loading, setLoading] = useState(false)
  const syncedFor = useRef<string | null>(null)
  const userId = user?.id ?? user?._id ?? null

  const persistGuest = useCallback((next: Cart) => {
    localStorage.setItem(GUEST_CART, JSON.stringify(next.items))
    setCart(next)
  }, [])

  const refresh = useCallback(async () => {
    if (!userId) {
      const local = calcCart(readStorage<Cart['items']>(GUEST_CART, []))
      setCart(local)
      setWishlist(readStorage<Product[]>(GUEST_WISHLIST, []))
      return
    }
    setLoading(true)
    try {
      const [cartResult, wishlistResult] = await Promise.all([cartApi.get(), wishlistApi.get()])
      setCart(calcCart(cartResult.items ?? []))
      setWishlist(wishlistResult.items ?? [])
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    if (!userId) {
      syncedFor.current = null
      setCart(calcCart(readStorage<Cart['items']>(GUEST_CART, [])))
      setWishlist(readStorage<Product[]>(GUEST_WISHLIST, []))
      return
    }
    if (syncedFor.current === userId) return
    syncedFor.current = userId

    const sync = async () => {
      setLoading(true)
      try {
        const guestCart = readStorage<Cart['items']>(GUEST_CART, [])
        const guestWishlist = readStorage<Product[]>(GUEST_WISHLIST, [])
        for (const item of guestCart.slice(0, 30)) {
          if (item.product?._id) {
            try {
              await cartApi.add(item.product._id, item.quantity)
            } catch {
              // Ignore conflicts for items already in the server cart.
            }
          }
        }
        for (const product of guestWishlist.slice(0, 50)) {
          if (product._id) {
            try {
              await wishlistApi.toggle(product._id)
            } catch {
              // Ignore conflicts.
            }
          }
        }
        localStorage.removeItem(GUEST_CART)
        localStorage.removeItem(GUEST_WISHLIST)
        await refresh()
      } catch (error) {
        toast.error(getErrorMessage(error))
      } finally {
        setLoading(false)
      }
    }
    void sync()
  }, [userId, refresh])

  const addToCart = useCallback(
    async (product: Product, quantity = 1) => {
      const requested = Math.max(1, Math.floor(quantity))
      if (requested > product.stock) {
        toast.error(`Only ${product.stock} available`)
        return
      }
      if (userId) {
        try {
          setCart(calcCart((await cartApi.add(product._id, requested)).items ?? []))
          toast.success('Added to bag')
        } catch (error) {
          toast.error(getErrorMessage(error))
        }
        return
      }
      const current = calcCart(readStorage<Cart['items']>(GUEST_CART, []))
      const existing = current.items.find((item) => item.product?._id === product._id)
      let items: Cart['items']
      if (existing) {
        const quantity = Math.min(existing.quantity + requested, Math.max(product.stock, 1))
        items = current.items.map((item) => (item.product?._id === product._id ? { ...item, quantity } : item))
      } else {
        items = [...current.items, { product, quantity: requested }]
      }
      persistGuest(calcCart(items))
      toast.success('Added to bag')
    },
    [userId, persistGuest],
  )

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (userId) {
        try {
          if (quantity <= 0) {
            setCart(calcCart((await cartApi.remove(productId)).items ?? []))
            return
          }
          setCart(calcCart((await cartApi.update(productId, quantity)).items ?? []))
        } catch (error) {
          toast.error(getErrorMessage(error))
          await refresh()
        }
        return
      }
      const current = calcCart(readStorage<Cart['items']>(GUEST_CART, []))
      const items = quantity <= 0
        ? current.items.filter((item) => item.product?._id !== productId)
        : current.items.map((item) => (item.product?._id === productId ? { ...item, quantity } : item))
      persistGuest(calcCart(items))
    },
    [userId, persistGuest, refresh],
  )

  const removeFromCart = useCallback(
    async (productId: string) => {
      if (userId) {
        try {
          setCart(calcCart((await cartApi.remove(productId)).items ?? []))
          toast.success('Removed from bag')
        } catch (error) {
          toast.error(getErrorMessage(error))
        }
        return
      }
      const current = calcCart(readStorage<Cart['items']>(GUEST_CART, []))
      persistGuest(calcCart(current.items.filter((item) => item.product?._id !== productId)))
      toast.success('Removed from bag')
    },
    [userId, persistGuest],
  )

  const clearCart = useCallback(async () => {
    if (userId) {
      try {
        setCart(calcCart((await cartApi.clear()).items ?? []))
      } catch (error) {
        toast.error(getErrorMessage(error))
      }
      return
    }
    persistGuest(emptyCart)
  }, [userId, persistGuest])

  const toggleWishlist = useCallback(
    async (product: Product) => {
      const productId = product._id
      if (userId) {
        try {
          const result = await wishlistApi.toggle(productId)
          setWishlist((current) => {
            if (result.added) {
              if (current.some((item) => item._id === productId)) return current
              return [...current, product]
            }
            return current.filter((item) => item._id !== productId)
          })
          toast.success(result.added ? 'Saved to wishlist' : 'Removed from wishlist')
        } catch (error) {
          toast.error(getErrorMessage(error))
        }
        return
      }
      const current = readStorage<Product[]>(GUEST_WISHLIST, [])
      const exists = current.some((item) => item._id === productId)
      const next = exists ? current.filter((item) => item._id !== productId) : [...current, product]
      localStorage.setItem(GUEST_WISHLIST, JSON.stringify(next))
      setWishlist(next)
      toast.success(exists ? 'Removed from wishlist' : 'Saved to wishlist')
    },
    [userId],
  )

  const isWishlisted = useCallback((productId: string) => wishlist.some((item) => item._id === productId), [wishlist])

  const viewProduct = useCallback((product: Product) => {
    setRecentlyViewed((current) => {
      const next = [product, ...current.filter((item) => item._id !== product._id)].slice(0, 8)
      localStorage.setItem(RECENT, JSON.stringify(next))
      return next
    })
  }, [])

  const clearRecentlyViewed = useCallback(() => {
    localStorage.removeItem(RECENT)
    setRecentlyViewed([])
  }, [])

  const value = useMemo<ShopContextValue>(
    () => ({
      cart,
      wishlist,
      recentlyViewed,
      cartCount: cart.totalItems,
      loading,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      viewProduct,
      clearRecentlyViewed,
      refresh,
    }),
    [cart, wishlist, recentlyViewed, loading, addToCart, updateQuantity, removeFromCart, clearCart, toggleWishlist, isWishlisted, viewProduct, clearRecentlyViewed, refresh],
  )

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export function useShop() {
  const ctx = useContext(ShopContext)
  if (!ctx) throw new Error('useShop must be used within ShopProvider')
  return ctx
}
