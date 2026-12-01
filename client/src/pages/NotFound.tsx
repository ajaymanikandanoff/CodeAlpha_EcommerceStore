import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="container-shell grid min-h-[65vh] place-items-center py-20 text-center">
      <div>
        <p className="font-display text-[8rem] leading-none text-champagne-300 dark:text-champagne-300/30 sm:text-[12rem]">404</p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl">This path leads nowhere</h1>
        <p className="mx-auto mt-4 max-w-md text-sm text-muted">The page you are looking for has moved, or perhaps it never existed. Let's get you back to the collection.</p>
        <Link to="/" className="btn-primary mt-8"><ArrowLeft size={16} /> Return home</Link>
      </div>
    </div>
  )
}
