import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { motion } from 'framer-motion'

interface Props {
  eyebrow?: string
  title: string
  description?: string
  actionLabel?: string
  actionTo?: string
  centered?: boolean
}

export function SectionHeading({ eyebrow, title, description, actionLabel, actionTo, centered }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.55 }}
      className={`mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between ${centered ? 'text-center' : ''}`}
    >
      <div className={centered ? 'mx-auto max-w-2xl' : 'max-w-2xl'}>
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h2 className="font-display text-3xl leading-tight sm:text-4xl lg:text-[2.75rem]">{title}</h2>
        {description && <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{description}</p>}
      </div>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="group inline-flex shrink-0 items-center gap-2 text-sm font-semibold">
          {actionLabel}
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      )}
    </motion.div>
  )
}
