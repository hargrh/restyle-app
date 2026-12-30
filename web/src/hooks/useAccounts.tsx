import { createContext, useContext, useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import usersData from '../data/users.json'

export type UserRecord = (typeof usersData)[number]

const CURRENT_USER_KEY = 'restyle-current-user'
const FAVORITES_KEY = 'restyle-user-favorites'
const SELLING_KEY = 'restyle-user-selling'

type AccountsContextValue = {
  users: UserRecord[]
  currentUser: (UserRecord & { favorites: string[]; selling: string[] }) | null
  login: (email: string, password: string) => { success: boolean; message?: string }
  logout: () => void
  setFavoritesForUser: (userId: string, favorites: string[]) => void
  setSellingForUser: (userId: string, selling: string[]) => void
  addSellingItem: (userId: string, itemId: string) => void
}

const AccountsContext = createContext<AccountsContextValue | null>(null)

function readStoredUserId(): string | null {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(CURRENT_USER_KEY)
}

function readFavoriteOverrides(): Record<string, string[]> {
  if (typeof window === 'undefined') return defaultFavorites
  const raw = window.localStorage.getItem(FAVORITES_KEY)
  if (!raw) return defaultFavorites
  try {
    const parsed = JSON.parse(raw) as Record<string, string[]>
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch (error) {
    console.warn('Unable to parse stored favorites', error)
    window.localStorage.removeItem(FAVORITES_KEY)
    return {}
  }
}

const defaultFavorites: Record<string, string[]> = usersData.reduce((acc, user) => {
  acc[user.id] = user.favorites ?? []
  return acc
}, {} as Record<string, string[]>)

const defaultSelling: Record<string, string[]> = usersData.reduce((acc, user) => {
  acc[user.id] = user.selling ?? []
  return acc
}, {} as Record<string, string[]>)

function readSellingOverrides(): Record<string, string[]> {
  if (typeof window === 'undefined') return defaultSelling
  const raw = window.localStorage.getItem(SELLING_KEY)
  if (!raw) return defaultSelling
  try {
    const parsed = JSON.parse(raw) as Record<string, string[]>
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch (error) {
    console.warn('Unable to parse stored selling data', error)
    window.localStorage.removeItem(SELLING_KEY)
    return {}
  }
}

export function AccountsProvider({ children }: { children: ReactNode }) {
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => readStoredUserId() ?? usersData[0]?.id ?? null)
  const [favoriteOverrides, setFavoriteOverrides] = useState<Record<string, string[]>>(readFavoriteOverrides)
  const [sellingOverrides, setSellingOverrides] = useState<Record<string, string[]>>(readSellingOverrides)

  useEffect(() => {
    if (currentUserId && typeof window !== 'undefined') {
      window.localStorage.setItem(CURRENT_USER_KEY, currentUserId)
    }
  }, [currentUserId])

  const currentUser = useMemo(() => {
    if (!currentUserId) return null
    const base = usersData.find((user) => user.id === currentUserId)
    if (!base) return null
    return {
      ...base,
      favorites: favoriteOverrides[currentUserId] ?? base.favorites ?? [],
      selling: sellingOverrides[currentUserId] ?? base.selling ?? [],
    }
  }, [currentUserId, favoriteOverrides, sellingOverrides])

  const login = useCallback((email: string, password: string) => {
    const match = usersData.find((user) => user.email.toLowerCase() === email.toLowerCase())
    if (!match || match.password !== password) {
      return { success: false, message: 'Invalid email or password' }
    }
    setCurrentUserId(match.id)
    return { success: true }
  }, [])

  const logout = useCallback(() => {
    setCurrentUserId(null)
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(CURRENT_USER_KEY)
    }
  }, [])

  const setFavoritesForUser = useCallback((userId: string, favorites: string[]) => {
    setFavoriteOverrides((prev) => {
      const next = { ...prev, [userId]: favorites }
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next))
      }
      return next
    })
  }, [])

  const setSellingForUser = useCallback((userId: string, selling: string[]) => {
    setSellingOverrides((prev) => {
      const next = { ...prev, [userId]: selling }
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(SELLING_KEY, JSON.stringify(next))
      }
      return next
    })
  }, [])

  const addSellingItem = useCallback((userId: string, itemId: string) => {
    setSellingOverrides((prev) => {
      const current = prev[userId] ?? defaultSelling[userId] ?? []
      if (current.includes(itemId)) {
        return prev
      }
      const nextList = [...current, itemId]
      const next = { ...prev, [userId]: nextList }
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(SELLING_KEY, JSON.stringify(next))
      }
      return next
    })
  }, [])

  const value = useMemo(() => ({
    users: usersData,
    currentUser,
    login,
    logout,
    setFavoritesForUser,
    setSellingForUser,
    addSellingItem,
  }), [currentUser, login, logout, setFavoritesForUser, setSellingForUser, addSellingItem])

  return (
    <AccountsContext.Provider value={value}>
      {children}
    </AccountsContext.Provider>
  )
}

export function useAccounts() {
  const ctx = useContext(AccountsContext)
  if (!ctx) {
    throw new Error('useAccounts must be used within AccountsProvider')
  }
  return ctx
}