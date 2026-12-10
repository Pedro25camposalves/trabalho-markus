import React, { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import type { LoginResponse, Role } from '../types'
import { login as apiLogin } from '../api/auth'

interface AuthContextType {
  user: LoginResponse | null
  token: string | null
  isAuthenticated: boolean
  isGerente: boolean
  login: (loginStr: string, senha: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

const STORAGE_TOKEN = 'girosmart_token'
const STORAGE_USER = 'girosmart_user'

function loadFromStorage(): { user: LoginResponse | null; token: string | null } {
  try {
    const token = localStorage.getItem(STORAGE_TOKEN)
    const userStr = localStorage.getItem(STORAGE_USER)
    if (token && userStr) return { token, user: JSON.parse(userStr) }
  } catch {}
  return { user: null, token: null }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user: initialUser, token: initialToken } = loadFromStorage()
  const [user, setUser] = useState<LoginResponse | null>(initialUser)
  const [token, setToken] = useState<string | null>(initialToken)

  const login = useCallback(async (loginStr: string, senha: string) => {
    const data = await apiLogin({ login: loginStr, senha })
    localStorage.setItem(STORAGE_TOKEN, data.token)
    localStorage.setItem(STORAGE_USER, JSON.stringify(data))
    setToken(data.token)
    setUser(data)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_TOKEN)
    localStorage.removeItem(STORAGE_USER)
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{
      user, token,
      isAuthenticated: !!token,
      isGerente: user?.role === 'GERENTE',
      login, logout
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro do AuthProvider')
  return ctx
}
