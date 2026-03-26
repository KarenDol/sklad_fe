"use client"

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react"
import type { User, Role } from "@/lib/types"
import { login as apiLogin, getMe } from "@/lib/api"

interface AuthContextType {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (username: string, password: string) => Promise<User>
  logout: () => void
  hasRole: (...roles: Role[]) => boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

const TOKEN_KEY = "warehouse_token"

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const savedToken = document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${TOKEN_KEY}=`))
      ?.split("=")[1]

    if (savedToken) {
      getMe(savedToken)
        .then((u) => {
          setUser(u)
          setToken(savedToken)
        })
        .catch(() => {
          document.cookie = `${TOKEN_KEY}=; max-age=0; path=/`
        })
        .finally(() => setIsLoading(false))
    } else {
      setIsLoading(false)
    }
  }, [])

  const login = useCallback(async (username: string, password: string) => {
    const res = await apiLogin(username, password)
    setUser(res.user)
    setToken(res.access_token)
    document.cookie = `${TOKEN_KEY}=${res.access_token}; path=/; max-age=${60 * 60 * 24 * 7}`
    return res.user
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    setToken(null)
    document.cookie = `${TOKEN_KEY}=; max-age=0; path=/`
  }, [])

  const hasRole = useCallback(
    (...roles: Role[]) => {
      if (!user) return false
      if (user.role === "admin") return true
      return roles.includes(user.role)
    },
    [user]
  )

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
