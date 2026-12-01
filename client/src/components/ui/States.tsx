import type { LucideIcon } from 'lucide-react'
import { ArrowRight, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'

interface StateProps {
  icon?: LucideIcon
  title: string
  description: string
  actionLabel?: string
  actionTo?: string
  onAction?: () => void
}

export function EmptyState({ icon: Icon, title, description, actionLabel, actionTo, onAction }: StateProps) {
  const content = (
    <>
      {Icon && (
        <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-full surface-muted">
          <Icon className="h-7 w-7 text-champagne-600 dark:text-champagne-300" />
        </div>
      )}
      <h3 className="font-display text-2xl sm:text-3xl">{title}</h3>
      <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">{description}</p>
      {actionLabel && (
        <span className="btn-primary mt-7 inline-flex">
          {actionLabel} <ArrowRight className="h-4 w-4" />
        </span>
      )}
    </>
  )

  return (
    <div className="card px-6 py-16 text-center">
      {actionTo ? <Link to={actionTo}>{content}</Link> : onAction ? <button onClick={onAction}>{content}</button> : content}
    </div>
  )
}

export function ErrorState({ title = 'We could not load this', description, onRetry }: { title?: string; description?: string; onRetry?: () => void }) {
  return (
    <div className="card px-6 py-14 text-center">
      <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-rose-500/10">
        <RefreshCw className="h-6 w-6 text-rose-500" />
      </div>
      <h3 className="font-display text-2xl">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">{description || 'Please check your connection and try again.'}</p>
      {onRetry && (
        <button className="btn-secondary mt-6" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}
