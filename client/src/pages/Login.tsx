import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('demo@aurelia.store')
  const [password, setPassword] = useState('demo123')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const from = (location.state as { from?: string } | null)?.from

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) return
    setLoading(true)
    try {
      const user = await login(email, password)
      navigate(from || (user.role === 'admin' ? '/admin' : '/'), { replace: true })
    } catch {
      // Toast handled in context.
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-[calc(100vh-74px)] lg:grid-cols-2">
      <div className="flex items-center justify-center px-5 py-14 sm:px-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-[420px]">
          <p className="eyebrow">Welcome back</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl">Sign in to AURELIA</h1>
          <p className="mt-3 text-sm text-muted">Your curated collection, orders and saved pieces are waiting.</p>

          <form onSubmit={submit} className="mt-9 space-y-5">
            <div>
              <label className="label" htmlFor="email">Email address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={16} />
                <input id="email" type="email" autoComplete="email" className="input !pl-11" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
              </div>
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="label !mb-0" htmlFor="password">Password</label>
                <button type="button" className="text-[11px] font-semibold text-champagne-600 hover:underline dark:text-champagne-300">Forgot password?</button>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={16} />
                <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" className="input !pl-11 !pr-12" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
                <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition hover:text-[var(--text)]" aria-label="Toggle password visibility">
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full !py-4">
              {loading ? 'Signing in…' : 'Sign in'} <ArrowRight size={16} />
            </button>
          </form>

          <div className="mt-7 rounded-2xl surface-muted p-4 text-xs leading-6 text-muted">
            <p className="font-bold text-[var(--text)]">Demo accounts</p>
            <p>Customer — demo@aurelia.store / demo123</p>
            <p>Admin — admin@aurelia.store / admin123</p>
          </div>

          <p className="mt-7 text-center text-sm text-muted">
            New to AURELIA? <Link to="/register" className="font-bold text-[var(--text)] underline decoration-champagne-400 underline-offset-4">Create an account</Link>
          </p>
        </motion.div>
      </div>

      <div className="relative hidden overflow-hidden bg-ink-950 lg:block">
        <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1400&q=90" alt="Premium watch" className="absolute inset-0 h-full w-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-14 text-white">
          <p className="text-[11px] uppercase tracking-[0.3em] text-champagne-300">The AURELIA life</p>
          <blockquote className="mt-4 max-w-md font-display text-3xl leading-snug">“Quality is not an act. It is a habit we practice in everything we curate.”</blockquote>
        </div>
      </div>
    </div>
  )
}
