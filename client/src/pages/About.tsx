import { motion } from 'framer-motion'
import { ArrowRight, Compass, HeartHandshake, Leaf, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { SectionHeading } from '@/components/ui/SectionHeading'

export default function About() {
  return (
    <div>
      <div className="container-shell py-10 sm:py-14">
        <Breadcrumbs items={[{ label: 'About us' }]} />
      </div>

      <section className="container-shell pb-16">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Our philosophy</p>
            <h1 className="mt-5 font-display text-5xl leading-[1.02] sm:text-6xl lg:text-7xl">
              We believe in <em className="text-champagne-600 dark:text-champagne-300">fewer, better things.</em>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-8 text-muted">
              AURELIA began with a simple observation: the objects we live with shape the way we feel. So we set out to curate a collection that honours material, craft and the quiet beauty of daily ritual.
            </p>
            <Link to="/shop" className="btn-primary mt-9">
              Discover the collection <ArrowRight size={16} />
            </Link>
          </div>
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }} className="relative">
            <img src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1400&q=90" alt="Crafted camera" className="aspect-[4/5] w-full rounded-[2.5rem] object-cover" />
            <div className="absolute -bottom-6 -left-6 hidden rounded-2xl surface p-6 shadow-lift sm:block">
              <p className="font-display text-4xl text-champagne-600 dark:text-champagne-300">12</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-muted">Years of curating</p>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="surface-muted py-20 sm:py-28">
        <div className="container-shell">
          <SectionHeading eyebrow="What guides us" title="Principles, not trends" centered description="Four commitments that shape every piece we choose and every experience we design." />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Compass, title: 'Intentional selection', body: 'Every object earns its place through design, function and finish.' },
              { icon: Leaf, title: 'Lasting materials', body: 'We favour pieces made to be repaired, kept and passed on.' },
              { icon: HeartHandshake, title: 'Human service', body: 'A real concierge, thoughtful answers and no scripted replies.' },
              { icon: Sparkles, title: 'Quiet innovation', body: 'Technology that serves the ritual, never interrupts it.' },
            ].map(({ icon: Icon, title, body }, i) => (
              <motion.div key={title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="card p-7">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-champagne-100 text-champagne-700 dark:bg-champagne-300/15 dark:text-champagne-200"><Icon size={21} /></span>
                <h3 className="mt-6 font-display text-xl">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="shipping" className="container-shell section">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div className="order-2 lg:order-1">
            <p className="eyebrow">The AURELIA promise</p>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl">Care, from click to doorstep.</h2>
            <div className="mt-8 space-y-6">
              {[
                ['White-glove delivery', 'Complimentary tracked shipping on all orders above $150, with protective, recyclable packaging.'],
                ['Thirty-day returns', 'If a piece is not right for your space, return it within 30 days in its original condition.'],
                ['Two-year assurance', 'Every product is covered against manufacturing defects for two full years.'],
              ].map(([title, body]) => (
                <div key={title} className="border-l-2 border-champagne-400 pl-5">
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted">{body}</p>
                </div>
              ))}
            </div>
          </div>
          <img src="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1400&q=90" alt="Leather goods" className="order-1 aspect-square rounded-[2.5rem] object-cover lg:order-2" />
        </div>
      </section>

      <section className="container-shell pb-8">
        <div className="rounded-[2.5rem] bg-ink-950 px-8 py-16 text-center text-white sm:px-16">
          <p className="eyebrow text-champagne-300">Join us</p>
          <h2 className="mx-auto mt-4 max-w-2xl font-display text-4xl sm:text-5xl">Live with fewer, better things.</h2>
          <Link to="/shop" className="btn mt-8 bg-champagne-300 text-ink-950 hover:bg-white">Explore the collection <ArrowRight size={16} /></Link>
        </div>
      </section>
    </div>
  )
}
