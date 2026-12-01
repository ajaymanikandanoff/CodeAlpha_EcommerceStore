import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Check, Eye, EyeOff, Lock, Mail, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const checks = [
    { label: 'At least 8 characters', valid: password.length >= 8 },
    { label: 'One uppercase letter', valid: /[A-Z]/.test(password) },
    { label: 'One number', valid: /\d/.test(password) },
  ]

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (name.trim().length < 2) return toast.error('Please enter your name')
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error('Please enter a valid email')
    if (password !== confirm) return toast.error('Passwords do not match')
    if (checks.some((check) => !check.valid)) return toast.error('Please choose a stronger password')
    setLoading(true)
    try {
      await register(name.trim(), email.trim(), password)
      navigate('/', { replace: true })
    } catch {
      // Toast handled in context.
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-[calc(100vh-74px)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink-950 lg:block">
        <img src="https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=1400&q=90" alt="Considered interior" className="absolute inset-0 h-full w-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-14 text-white">
          <p className="text-[11px] uppercase tracking-[0.3em] text-champagne-300">Join the studio</p>
          <h2 className="mt-4 max-w-md font-display text-4xl leading-tight">An invitation to live with intention.</h2>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-14 sm:px-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-[440px]">
          <p className="eyebrow">Become a member</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl">Create your account</h1>
          <p className="mt-3 text-sm text-muted">One membership, a world of considered objects.</p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <div>
              <label className="label" htmlFor="name">Full name</label>
              <div className="relative">
                <UserRound className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={16} />
                <input id="name" className="input !pl-11" value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Morgan" autoComplete="name" />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="email">Email address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={16} />
                <input id="email" type="email" className="input !pl-11" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={16} />
                <input id="password" type={showPassword ? 'text' : 'password'} className="input !pl-11 !pr-12" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a password" autoComplete="new-password" />
                <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" aria-label="Toggle password visibility">
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
                {checks.map((check) => (
                  <span key={check.label} className={`flex items-center gap-1 text-[11px] ${check.valid ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted'}`}>
                    <Check size={12} /> {check.label}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <label className="label" htmlFor="confirm">Confirm password</label>
              <input id="confirm" type={showPassword ? 'text' : 'password'} className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat your password" autoComplete="new-password" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full !py-4">
              {loading ? 'Creating account…' : 'Create account'} <ArrowRight size={16} />
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-muted">
            Already a member? <Link to="/login" className="font-bold text-[var(--text)] underline decoration-champagne-400 underline-offset-4">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
