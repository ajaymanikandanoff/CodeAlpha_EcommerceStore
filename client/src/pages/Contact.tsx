import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react'
import toast from 'react-hot-toast'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { SectionHeading } from '@/components/ui/SectionHeading'

const faqs = [
  ['How long does delivery take?', 'Standard delivery is 3–5 business days. Orders over $150 ship complimentary with tracking.'],
  ['Can I return an item?', 'Yes. Returns are accepted within 30 days in original condition, with free return shipping.'],
  ['Do you ship internationally?', 'We currently ship across the United States and Canada. International shipping is coming soon.'],
  ['How do I track my order?', 'Use the tracking page with the order number from your confirmation email.'],
]

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sending, setSending] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(form.email) || form.message.trim().length < 10) {
      toast.error('Please complete the form with a valid email and message')
      return
    }
    setSending(true)
    await new Promise((resolve) => window.setTimeout(resolve, 700))
    toast.success('Message sent — our concierge will reply shortly')
    setForm({ name: '', email: '', subject: '', message: '' })
    setSending(false)
  }

  return (
    <div className="container-shell py-10 sm:py-14">
      <Breadcrumbs items={[{ label: 'Contact us' }]} />
      <div className="mt-9 max-w-3xl">
        <p className="eyebrow">We are here</p>
        <h1 className="mt-3 font-display text-5xl sm:text-6xl">Let's talk about <em>the details.</em></h1>
        <p className="mt-5 text-base leading-7 text-muted">Questions about a piece, an order or your account? Our concierge team answers every message personally.</p>
      </div>

      <div className="mt-14 grid gap-8 lg:grid-cols-[1fr_360px]">
        <motion.form onSubmit={submit} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card p-7 sm:p-9">
          <h2 className="font-display text-2xl">Send us a message</h2>
          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="contact-name">Your name</label>
              <input id="contact-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Alex Morgan" />
            </div>
            <div>
              <label className="label" htmlFor="contact-email">Email address</label>
              <input id="contact-email" type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="contact-subject">Subject</label>
              <input id="contact-subject" className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="How can we help?" />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="contact-message">Message</label>
              <textarea id="contact-message" className="input min-h-40 resize-none" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us a little more…" />
            </div>
          </div>
          <button type="submit" disabled={sending} className="btn-primary mt-7">
            {sending ? 'Sending…' : 'Send message'} <Send size={16} />
          </button>
        </motion.form>

        <div className="space-y-5">
          <div className="card p-7">
            <h2 className="font-display text-xl">Concierge</h2>
            <div className="mt-6 space-y-5 text-sm">
              <Info icon={Mail} label="Email" value="concierge@aurelia.store" href="mailto:concierge@aurelia.store" />
              <Info icon={Phone} label="Phone" value="+1 (212) 555-0142" href="tel:+12125550142" />
              <Info icon={MapPin} label="Studio" value="124 Design District, New York" />
              <Info icon={Clock} label="Hours" value="Mon–Fri, 9am–6pm EST" />
            </div>
          </div>
          <div className="rounded-3xl bg-ink-950 p-7 text-white">
            <MessageCircle size={22} className="text-champagne-300" />
            <h3 className="mt-4 font-display text-xl">Prefer to browse first?</h3>
            <p className="mt-2 text-sm text-white/55">Our collection notes are detailed and honest — everything you need to choose well.</p>
          </div>
        </div>
      </div>

      <section id="faq" className="section">
        <SectionHeading eyebrow="Good to know" title="Frequently asked questions" centered />
        <div className="mx-auto max-w-3xl space-y-3">
          {faqs.map(([question, answer]) => <Faq key={question} question={question} answer={answer} />)}
        </div>
      </section>
    </div>
  )
}

function Info({ icon: Icon, label, value, href }: { icon: typeof Mail; label: string; value: string; href?: string }) {
  return (
    <div className="flex items-start gap-3">
      <Icon size={17} className="mt-0.5 shrink-0 text-champagne-600" />
      <div>
        <p className="text-[10px] uppercase tracking-[0.14em] text-muted">{label}</p>
        {href ? <a href={href} className="mt-1 block font-semibold hover:text-champagne-600">{value}</a> : <p className="mt-1 font-semibold">{value}</p>}
      </div>
    </div>
  )
}

function Faq({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="card overflow-hidden">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-4 p-5 text-left text-sm font-semibold">
        {question}
        <ChevronDown size={17} className={`shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <p className="px-5 pb-5 text-sm leading-7 text-muted">{answer}</p>}
    </div>
  )
}
