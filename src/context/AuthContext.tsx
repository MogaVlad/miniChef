'use client'

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase'
import type { User as SupabaseUser } from '@supabase/supabase-js'
import {
  checkPassword, createDemoAccount, readAccounts, readSession, upgradeOldAccounts, withPassword, writeAccounts, writeSession,
  type LocalAccount,
} from '@/lib/localAccounts'

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  createdAt: string
}

interface AuthValue {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  /** Only there when accounts live in this browser. */
  loginAsDemo?: () => void
  /** `confirmEmail` means the account exists but the link in the email has to be opened first. */
  register: (email: string, password: string, firstName: string, lastName: string) => Promise<{ success: boolean; error?: string; confirmEmail?: boolean }>
  logout: () => Promise<void>
  updateProfile: (fields: Partial<Pick<User, 'firstName' | 'lastName'>>) => Promise<{ success: boolean; error?: string }>
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>
}

const AuthContext = createContext<AuthValue | null>(null)

// --- Accounts in this browser, used when Supabase isn't set up ---

function toUser({ id, email, firstName, lastName, createdAt }: LocalAccount): User {
  return { id, email, firstName, lastName, createdAt }
}

function LocalAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    upgradeOldAccounts().catch(() => {}).then(() => {
      const account = readSession()
      if (account) setUser(toUser(account))
      setLoading(false)
    })
  }, [])

  const enter = useCallback((account: LocalAccount) => {
    writeSession(account.id)
    setUser(toUser(account))
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const account = readAccounts().find(a => a.email.toLowerCase() === email.toLowerCase())
    if (!account || !(await checkPassword(account, password))) {
      return { success: false, error: 'Wrong email or password.' }
    }
    enter(account)
    return { success: true }
  }, [enter])

  const loginAsDemo = useCallback(() => enter(createDemoAccount()), [enter])

  const register = useCallback(async (email: string, password: string, firstName: string, lastName: string) => {
    if (readAccounts().some(a => a.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, error: 'An account with this email already exists.' }
    }
    const account = await withPassword({
      id: crypto.randomUUID(), email, firstName, lastName, createdAt: new Date().toISOString(),
    }, password)
    writeAccounts([...readAccounts(), account])
    enter(account)
    return { success: true }
  }, [enter])

  const logout = useCallback(async () => {
    writeSession(null)
    setUser(null)
  }, [])

  const updateProfile = useCallback(async (fields: Partial<Pick<User, 'firstName' | 'lastName'>>) => {
    const account = readAccounts().find(a => a.id === user?.id)
    if (!account) return { success: false, error: 'Not logged in.' }
    const updated = { ...account, ...fields }
    writeAccounts(readAccounts().map(a => a.id === updated.id ? updated : a))
    setUser(toUser(updated))
    return { success: true }
  }, [user])

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    const account = readAccounts().find(a => a.id === user?.id)
    if (!account) return { success: false, error: 'Not logged in.' }
    if (!account.hash) return { success: false, error: 'The demo account has no password.' }
    if (!(await checkPassword(account, currentPassword))) return { success: false, error: 'Current password is incorrect.' }
    const updated = await withPassword(account, newPassword)
    writeAccounts(readAccounts().map(a => a.id === updated.id ? updated : a))
    return { success: true }
  }, [user])

  return (
    <AuthContext.Provider value={{ user, loading, login, loginAsDemo, register, logout, updateProfile, changePassword }}>
      {children}
    </AuthContext.Provider>
  )
}

// --- Supabase auth ---

async function fetchProfile(supaUser: SupabaseUser): Promise<User | null> {
  const { data } = await getSupabase()
    .from('profiles')
    .select('first_name, last_name, created_at')
    .eq('id', supaUser.id)
    .single()

  if (!data) return null
  return {
    id: supaUser.id,
    email: supaUser.email ?? '',
    firstName: data.first_name,
    lastName: data.last_name,
    createdAt: data.created_at,
  }
}

function SupabaseAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const initializedRef = useRef(false)

  useEffect(() => {
    if (initializedRef.current) return
    initializedRef.current = true

    getSupabase().auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        const profile = await fetchProfile(session.user)
        setUser(profile)
      }
      setLoading(false)
    })

    const { data: { subscription } } = getSupabase().auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT') {
        setUser(null)
        return
      }
      if (event === 'SIGNED_IN' && session?.user) {
        const profile = await fetchProfile(session.user)
        setUser(profile)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const { data, error } = await getSupabase().auth.signInWithPassword({ email, password })
    if (error) return { success: false, error: error.message }
    if (data.user) {
      const profile = await fetchProfile(data.user)
      setUser(profile)
    }
    return { success: true }
  }, [])

  const register = useCallback(async (email: string, password: string, firstName: string, lastName: string) => {
    const { data, error } = await getSupabase().auth.signUp({
      email,
      password,
      options: { data: { first_name: firstName, last_name: lastName } },
    })
    if (error) return { success: false, error: error.message }
    if (!data.user || !data.session) return { success: true, confirmEmail: true }
    setUser(await fetchProfile(data.user))
    return { success: true }
  }, [])

  const logout = useCallback(async () => {
    await getSupabase().auth.signOut()
    setUser(null)
  }, [])

  const updateProfile = useCallback(async (fields: Partial<Pick<User, 'firstName' | 'lastName'>>) => {
    if (!user) return { success: false, error: 'Not logged in.' }

    const updates: Record<string, string> = {}
    if (fields.firstName !== undefined) updates.first_name = fields.firstName
    if (fields.lastName !== undefined) updates.last_name = fields.lastName

    const { error } = await getSupabase()
      .from('profiles')
      .update(updates)
      .eq('id', user.id)

    if (error) return { success: false, error: error.message }

    setUser(prev => prev ? {
      ...prev,
      firstName: fields.firstName ?? prev.firstName,
      lastName: fields.lastName ?? prev.lastName,
    } : null)
    return { success: true }
  }, [user])

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    if (!user) return { success: false, error: 'Not logged in.' }

    const { error: verifyError } = await getSupabase().auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    })
    if (verifyError) return { success: false, error: 'Current password is incorrect.' }

    const { error } = await getSupabase().auth.updateUser({ password: newPassword })
    if (error) return { success: false, error: error.message }
    return { success: true }
  }, [user])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile, changePassword }}>
      {children}
    </AuthContext.Provider>
  )
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  if (isSupabaseConfigured()) {
    return <SupabaseAuthProvider>{children}</SupabaseAuthProvider>
  }
  return <LocalAuthProvider>{children}</LocalAuthProvider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
