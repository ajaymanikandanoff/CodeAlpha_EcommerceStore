import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, CreditCard, Lock, Tag, Truck, Wallet } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '@/context/AuthContext'
import { useShop } from '@/context/ShopContext'
import { couponApi, orderApi } from '@/lib/api'
import type { Coupon, ShippingAddress } from '@/types'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { EmptyState } from '@/components/ui/States'
import { formatPrice, productImage } from '@/lib/utils'

const initialAddress: ShippingAddress = {
  fullName: '',
  phone: '',
  street: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'United States',
}

export default function Checkout() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { cart, clearCart } = useShop()
  const [address, setAddress] = useState<ShippingAddress>(() => ({
    ...initialAddress,
    fullName: user?.name || '',
  }))
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod'>('card')
  const [cardNumber, setCardNumber] = useState('')
  const [cardHolder, setCardHolder] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvc, setCardCvc] = useState('')
  const [couponCode, setCouponCode] = useState('')
  const [coupon, setCoupon] = useState<Coupon | null>(null)
  const [discount, setDiscount] = useState(0)
  const [applying, setApplying] = useState(false)
  const [placing, setPlacing] = useState(false)

  const shipping = useMemo(() => (cart.subtotal >= 150 ? 0 : 12), [cart.subtotal])
  const tax = useMemo(() => Math.round(cart.subtotal * 0.08 * 100) / 100, [cart.subtotal])
  const total = Math.max(0, cart.subtotal + shipping + tax - discount)

  const setField = (key: keyof ShippingAddress, value: string) => setAddress((current) => ({ ...current, [key]: value }))

  const applyCoupon = async () => {
    if (!couponCode.trim()) return
    setApplying(true)
    try {
      const result = await couponApi.validate(couponCode.trim().toUpperCase(), cart.subtotal)
      setCoupon(result.coupon)
      setDiscount(result.discount)
      toast.success(`Coupon applied — ${formatPrice(result.discount)} off`)
    } catch (error) {
      setCoupon(null)
      setDiscount(0)
      toast.error(error instanceof Error ? error.message : 'Invalid coupon')
    } finally {
      setApplying(false)
    }
  }

  const placeOrder = async (event: React.FormEvent) => {
    event.preventDefault()
    const required: (keyof ShippingAddress)[] = ['fullName', 'phone', 'street', 'city', 'state', 'postalCode', 'country']
    const missing = required.find((key) => !String(address[key]).trim())
    if (missing) {
      toast.error('Please complete all shipping fields')
      return
    }
    if (paymentMethod === 'card' && cardNumber.replace(/\D/g, '').length < 16) {
      toast.error('Enter a 16-digit test card number')
      return
    }
    if (paymentMethod === 'card' && (!cardExpiry.trim() || cardCvc.trim().length < 3)) {
      toast.error('Enter valid test card details')
      return
    }
    if (!cart.items.length) {
      toast.error('Your bag is empty')
      return
    }

    setPlacing(true)
    try {
      const { order } = await orderApi.create({
        items: cart.items.map((item) => ({ productId: item.product._id, quantity: item.quantity })),
        shippingAddress: address,
        paymentMethod,
        couponCode: coupon?.code,
        paymentDetails: paymentMethod === 'card' ? { cardNumber: cardNumber.replace(/\D/g, '').slice(-4), cardHolder } : undefined,
      })
      await clearCart()
      toast.success('Order placed successfully')
      navigate(`/order/confirmation/${order._id}`, { replace: true })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not place order')
    } finally {
      setPlacing(false)
    }
  }

  if (!cart.items.length) {
    return (
      <div className="container-shell py-14">
        <Breadcrumbs items={[{ label: 'Checkout' }]} />
        <div className="mt-12">
          <EmptyState
            title="Nothing to check out"
            description="Your bag is empty. Add a few considered pieces before continuing."
            actionLabel="Browse the shop"
            actionTo="/shop"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="container-shell py-10 sm:py-14">
      <Breadcrumbs items={[{ label: 'Bag', to: '/cart' }, { label: 'Checkout' }]} />
      <div className="mt-9">
        <p className="eyebrow">Almost yours</p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl">Checkout</h1>
      </div>

      <form onSubmit={placeOrder} className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px]">
        <div className="space-y-8">
          <section className="card p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-champagne-100 text-xs font-bold text-champagne-800 dark:bg-champagne-300/15 dark:text-champagne-200">1</span>
              <h2 className="font-display text-2xl">Delivery details</h2>
            </div>
            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <Field label="Full name" value={address.fullName} onChange={(v) => setField('fullName', v)} placeholder="Alex Morgan" className="sm:col-span-2" />
              <Field label="Phone number" value={address.phone} onChange={(v) => setField('phone', v)} placeholder="+1 212 555 0100" className="sm:col-span-2" />
              <Field label="Street address" value={address.street} onChange={(v) => setField('street', v)} placeholder="124 Design District" className="sm:col-span-2" />
              <Field label="City" value={address.city} onChange={(v) => setField('city', v)} placeholder="New York" />
              <Field label="State / Region" value={address.state} onChange={(v) => setField('state', v)} placeholder="NY" />
              <Field label="Postal code" value={address.postalCode} onChange={(v) => setField('postalCode', v)} placeholder="10001" />
              <Field label="Country" value={address.country} onChange={(v) => setField('country', v)} placeholder="United States" />
            </div>
          </section>

          <section className="card p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-champagne-100 text-xs font-bold text-champagne-800 dark:bg-champagne-300/15 dark:text-champagne-200">2</span>
              <h2 className="font-display text-2xl">Payment</h2>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <PaymentOption active={paymentMethod === 'card'} onClick={() => setPaymentMethod('card')} icon={CreditCard} title="Card" subtitle="Secure test mode" />
              <PaymentOption active={paymentMethod === 'cod'} onClick={() => setPaymentMethod('cod')} icon={Wallet} title="Cash on delivery" subtitle="Pay when it arrives" />
            </div>

            {paymentMethod === 'card' ? (
              <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-2xl surface-muted p-5">
                <div className="mb-5 flex items-center gap-2 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  <Lock size={13} /> Test payment gateway — no real charge is made
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Card number" value={cardNumber} onChange={(v) => setCardNumber(v)} placeholder="4242 4242 4242 4242" className="sm:col-span-2" />
                  <Field label="Cardholder name" value={cardHolder} onChange={(v) => setCardHolder(v)} placeholder="Alex Morgan" className="sm:col-span-2" />
                  <Field label="Expiry" value={cardExpiry} onChange={(v) => setCardExpiry(v)} placeholder="12/28" />
                  <Field label="CVC" value={cardCvc} onChange={(v) => setCardCvc(v)} placeholder="123" />
                </div>
              </motion.div>
            ) : (
              <div className="mt-6 flex items-start gap-3 rounded-2xl surface-muted p-5 text-sm text-muted">
                <Truck size={18} className="mt-0.5 shrink-0 text-champagne-600" />
                Our concierge will confirm your order by email. Please have the exact amount ready at delivery.
              </div>
            )}
          </section>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="card p-7">
            <h2 className="font-display text-2xl">Your order</h2>
            <div className="mt-6 max-h-64 space-y-4 overflow-y-auto pr-1">
              {cart.items.map((item) => (
                <div key={item.product._id} className="flex items-center gap-3">
                  <div className="relative">
                    <img src={productImage(item.product)} alt="" className="h-14 w-14 rounded-xl object-cover" />
                    <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-ink-950 text-[10px] font-bold text-white dark:bg-champagne-300 dark:text-ink-950">{item.quantity}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold">{item.product.name}</p>
                    <p className="text-[11px] text-muted">{formatPrice(item.product.price)}</p>
                  </div>
                  <p className="text-xs font-bold">{formatPrice(item.product.price * item.quantity)}</p>
                </div>
              ))}
            </div>

            <div className="divider my-6" />

            <div className="space-y-3 text-sm">
              <SummaryRow label="Subtotal" value={formatPrice(cart.subtotal)} />
              <SummaryRow label="Shipping" value={shipping === 0 ? 'Complimentary' : formatPrice(shipping)} />
              <SummaryRow label="Estimated tax" value={formatPrice(tax)} />
              {discount > 0 && <SummaryRow label={`Discount${coupon ? ` (${coupon.code})` : ''}`} value={`-${formatPrice(discount)}`} accent />}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-black/[.07] pt-5 dark:border-white/10">
              <span className="font-semibold">Total</span>
              <span className="font-display text-3xl">{formatPrice(total)}</span>
            </div>

            <div className="mt-7">
              <label className="label" htmlFor="coupon">Have a coupon?</label>
              <div className="flex gap-2">
                <input
                  id="coupon"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="WELCOME10"
                  className="input !py-2.5"
                  disabled={Boolean(coupon)}
                />
                <button
                  type="button"
                  onClick={() => void applyCoupon()}
                  disabled={applying || Boolean(coupon)}
                  className="btn-secondary shrink-0 !px-4 !py-2.5"
                >
                  {coupon ? <Check size={16} /> : <Tag size={16} />}
                </button>
              </div>
              {coupon && (
                <button type="button" onClick={() => { setCoupon(null); setCouponCode(''); setDiscount(0) }} className="mt-2 text-[11px] text-rose-500 hover:underline">
                  Remove coupon
                </button>
              )}
              {!coupon && <p className="mt-2 text-[11px] text-muted">Try WELCOME10 or LUXE20</p>}
            </div>

            <button type="submit" disabled={placing} className="btn-primary mt-7 w-full !py-4">
              {placing ? 'Placing your order…' : `Place order · ${formatPrice(total)}`}
            </button>
            <p className="mt-4 text-center text-[11px] leading-relaxed text-muted">
              By placing your order you agree to our terms and privacy policy.
            </p>
          </div>
          <Link to="/cart" className="mt-4 block text-center text-xs font-semibold text-muted hover:text-[var(--text)]">← Back to bag</Link>
        </aside>
      </form>
    </div>
  )
}

function Field({ label, value, onChange, placeholder, className = '' }: { label: string; value: string; onChange: (value: string) => void; placeholder: string; className?: string }) {
  return (
    <div className={className}>
      <label className="label">{label}</label>
      <input className="input" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  )
}

function PaymentOption({ active, onClick, icon: Icon, title, subtitle }: { active: boolean; onClick: () => void; icon: typeof CreditCard; title: string; subtitle: string }) {
  return (
    <button type="button" onClick={onClick} className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${active ? 'border-champagne-400 bg-champagne-50 dark:bg-champagne-300/10' : 'border-black/10 hover:border-champagne-300 dark:border-white/10'}`}>
      <Icon size={19} className={active ? 'text-champagne-600' : 'text-muted'} />
      <span>
        <span className="block text-sm font-bold">{title}</span>
        <span className="text-[11px] text-muted">{subtitle}</span>
      </span>
      <span className={`ml-auto grid h-4 w-4 place-items-center rounded-full border ${active ? 'border-champagne-500 bg-champagne-500' : 'border-black/20 dark:border-white/20'}`}>
        {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
      </span>
    </button>
  )
}

function SummaryRow({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-muted">{label}</span>
      <span className={accent ? 'font-semibold text-emerald-600 dark:text-emerald-400' : 'font-semibold'}>{value}</span>
    </div>
  )
}
