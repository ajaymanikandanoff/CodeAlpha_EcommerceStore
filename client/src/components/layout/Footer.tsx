import { useState } from 'react'
import { ArrowRight, Instagram, Linkedin, Mail, MapPin, Phone, Twitter } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

export function Footer() {
  const [email, setEmail] = useState('')

  const subscribe = (event: React.FormEvent) => {
    event.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast.error('Please enter a valid email address')
      return
    }
    toast.success('You are on the list. Welcome to AURELIA.')
    setEmail('')
  }

  return (
    <footer className="mt-24 border-t border-black/[.07] bg-ink-950 text-white dark:border-white/10">
      <div className="container-shell py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-champagne-300 font-display text-lg text-ink-950">A</span>
              <span className="text-lg font-extrabold tracking-[0.28em]">AURELIA</span>
            </Link>
            <p className="mt-5 text-sm leading-7 text-white/55">
             objects for considered living. We curate enduring design, tactile quality and quiet innovation for people who notice the difference.
            </p>
            <div className="mt-6 space-y-2.5 text-xs text-white/55">
              <p className="flex items-center gap-2.5"><MapPin size={14} className="text-champagne-300" /> Studio 08, 124 Design District, New York</p>
              <p className="flex items-center gap-2.5"><Mail size={14} className="text-champagne-300" /> concierge@aurelia.store</p>
              <p className="flex items-center gap-2.5"><Phone size={14} className="text-champagne-300" /> +1 (212) 555-0142</p>
            </div>
          </div>

          <FooterColumn title="Explore" links={[
            ['New arrivals', '/shop?sort=newest'], ['Best sellers', '/shop?sort=popular'], ['All categories', '/categories'], ['Our story', '/about'],
          ]} />
          <FooterColumn title="Support" links={[
            ['Track your order', '/track'], ['Shipping & returns', '/about#shipping'], ['Contact concierge', '/contact'], ['Frequently asked', '/contact#faq'],
          ]} />
          <div>
            <h4 className="mb-5 text-[11px] font-bold uppercase tracking-[0.22em] text-champagne-300">The edit</h4>
            <p className="text-sm text-white/55">Early access to collections, stories and private offers.</p>
            <form onSubmit={subscribe} className="mt-5 flex items-center gap-2 rounded-full border border-white/15 bg-white/[.04] p-1.5 pl-4">
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Email address" className="w-full min-w-0 bg-transparent text-xs outline-none placeholder:text-white/35" />
              <button type="submit" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-champagne-300 text-ink-950 transition hover:bg-white" aria-label="Subscribe">
                <ArrowRight size={16} />
              </button>
            </form>
            <div className="mt-6 flex gap-3">
              {[Instagram, Twitter, Linkedin].map((Icon, i) => (
                <a key={i} href="#" aria-label="Social profile" className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/60 transition hover:border-champagne-300 hover:text-champagne-300">
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-5 border-t border-white/10 pt-7 text-[11px] text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} AURELIA Studio. Crafted with intention.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span>VISA</span><span>MC</span><span>AMEX</span><span>PAYPAL</span><span>APPLE PAY</span>
          </div>
          <p>Privacy · Terms · Accessibility</p>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h4 className="mb-5 text-[11px] font-bold uppercase tracking-[0.22em] text-champagne-300">{title}</h4>
      <ul className="space-y-3">
        {links.map(([label, to]) => (
          <li key={label}>
            <Link to={to} className="text-sm text-white/55 transition hover:text-white">{label}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
