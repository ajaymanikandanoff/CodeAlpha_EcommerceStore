import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { PageLoader } from '@/components/ui/PageLoader'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { useAuth } from '@/context/AuthContext'

const Home = lazy(() => import('@/pages/Home'))
const Shop = lazy(() => import('@/pages/Shop'))
const Categories = lazy(() => import('@/pages/Categories'))
const ProductDetails = lazy(() => import('@/pages/ProductDetails'))
const SearchResults = lazy(() => import('@/pages/SearchResults'))
const Wishlist = lazy(() => import('@/pages/Wishlist'))
const Cart = lazy(() => import('@/pages/Cart'))
const Checkout = lazy(() => import('@/pages/Checkout'))
const Login = lazy(() => import('@/pages/Login'))
const Register = lazy(() => import('@/pages/Register'))
const Profile = lazy(() => import('@/pages/Profile'))
const OrderHistory = lazy(() => import('@/pages/OrderHistory'))
const OrderTracking = lazy(() => import('@/pages/OrderTracking'))
const OrderConfirmation = lazy(() => import('@/pages/OrderConfirmation'))
const About = lazy(() => import('@/pages/About'))
const Contact = lazy(() => import('@/pages/Contact'))
const NotFound = lazy(() => import('@/pages/NotFound'))
const AdminDashboard = lazy(() => import('@/pages/admin/Dashboard'))
const AdminProducts = lazy(() => import('@/pages/admin/Products'))
const AdminOrders = lazy(() => import('@/pages/admin/Orders'))
const AdminUsers = lazy(() => import('@/pages/admin/Users'))
const AdminCoupons = lazy(() => import('@/pages/admin/Coupons'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

function AuthSync() {
  const { refreshUser, token } = useAuth()
  useEffect(() => {
    if (!token) return
    const handler = () => {
      void refreshUser().catch(() => undefined)
    }
    window.addEventListener('focus', handler)
    return () => window.removeEventListener('focus', handler)
  }, [token, refreshUser])
  return null
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
        <AuthSync />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="shop" element={<Shop />} />
              <Route path="categories" element={<Categories />} />
              <Route path="product/:slug" element={<ProductDetails />} />
              <Route path="search" element={<SearchResults />} />
              <Route path="cart" element={<Cart />} />
              <Route path="track" element={<OrderTracking />} />
              <Route path="about" element={<About />} />
              <Route path="contact" element={<Contact />} />
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
              <Route element={<ProtectedRoute />}>
                <Route path="checkout" element={<Checkout />} />
                <Route path="wishlist" element={<Wishlist />} />
                <Route path="profile" element={<Profile />} />
                <Route path="orders" element={<OrderHistory />} />
                <Route path="orders/:id" element={<OrderTracking />} />
                <Route path="order/confirmation/:id" element={<OrderConfirmation />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Route>

            <Route element={<ProtectedRoute adminOnly />}>
              <Route path="admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="coupons" element={<AdminCoupons />} />
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ErrorBoundary>
  )
}
