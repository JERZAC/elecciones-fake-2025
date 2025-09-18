"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import { type User, isAuthenticated, getCurrentUser, logout, login } from "@/lib/auth"

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (password: string) => boolean
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (isAuthenticated()) {
      setUser(getCurrentUser())
    }
    setIsLoading(false)
  }, [])

  const handleLogin = (password: string): boolean => {
    const success = login(password)
    if (success) {
      setUser(getCurrentUser())
    }
    return success
  }

  const handleLogout = () => {
    logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login: handleLogin, logout: handleLogout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
