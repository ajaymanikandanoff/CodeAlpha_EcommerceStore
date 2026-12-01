import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

export interface Crumb {
  label: string
  to?: string
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="flex flex-wrap items-center gap-2 text-xs text-muted" aria-label="Breadcrumb">
      <Link to="/" className="hover:text-[var(--text)]">Home</Link>
      {items.map((item, i) => (
        <span key={`${item.label}-${i}`} className="flex items-center gap-2">
          <ChevronRight size={12} />
          {item.to ? <Link to={item.to} className="hover:text-[var(--text)]">{item.label}</Link> : <span className="font-semibold text-[var(--text)]">{item.label}</span>}
        </span>
      ))}
    </nav>
  )
}
