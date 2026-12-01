import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import toast from 'react-hot-toast'
import { authApi, TOKEN_KEY } from '@/lib/api'
import type { User } from '@/types'
import { getErrorMessage } from '@/lib/utils'

interface AuthContextValue {
  user: User | null
  token: string | null
  loading: boolean
  isAuthenticated: boolean
  isAdmin: boolean
  login: (email: string, password: string) => Promise<User>
  register: (name: string, email: string, password: string) => Promise<User>
  logout: () => void
  refreshUser: () => Promise<void>
  updateProfile: (data: Partial<Pick<User, 'name' | 'email' | 'phone' | 'avatar'>>) => Promise<void>
  updatePassword: (currentPassword: string, newPassword: string) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    try {
      const { user: fresh } = await authApi.me()
      setUser(fresh)
    } catch (error) {
      localStorage.removeItem(TOKEN_KEY)
      setToken(null)
      setUser(null)
      throw error
    }
  }, [])

  useEffect(() => {
    let active = true
    if (!token) {
      setLoading(false)
      return
    }
    authApi
      .me()
      .then(({ user: fresh }) => {
        if (active) setUser(fresh)
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        if (active) {
          setToken(null)
          setUser(null)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token])

  const persist = useCallback((nextToken: string, nextUser: User) => {
    localStorage.setItem(TOKEN_KEY, nextToken)
    setToken(nextToken)
    setUser(nextUser)
  }, [])

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const result = await authApi.login({ email, password })
        persist(result.token, result.user)
        toast.success(`Welcome back, ${result.user.name.split(' ')[0]}`)
        return result.user
      } catch (error) {
        toast.error(getErrorMessage(error))
        throw error
      }
    },
    [persist],
  )

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      try {
        const result = await authApi.register({ name, email, password })
        persist(result.token, result.user)
        toast.success('Your account is ready. Welcome to AURELIA.')
        return result.user
      } catch (error) {
        toast.error(getErrorMessage(error))
        throw error
      }
    },
    [persist],
  )

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setUser(null)
    toast.success('Signed out')
  }, [])

  const updateProfile = useCallback(async (data: Partial<Pick<User, 'name' | 'email' | 'phone' | 'avatar'>>) => {
    try {
      const { user: fresh } = await authApi.updateProfile(data)
      setUser(fresh)
      toast.success('Profile updated')
    } catch (error) {
      toast.error(getErrorMessage(error))
      throw error
    }
  }, [])

  const updatePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    try {
      await authApi.updatePassword({ currentPassword, newPassword })
      toast.success('Password changed successfully')
    } catch (error) {
      toast.error(getErrorMessage(error))
      throw error
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token && user),
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
      refreshUser,
      updateProfile,
      updatePassword,
    }),
    [user, token, loading, login, register, logout, refreshUser, updateProfile, updatePassword],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
