import React, { createContext, useContext } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from '@/services/apiClient'
import { veritasApi } from '@/services/veritasApi'
import type { User } from '@/types/api'

interface AuthContextValue {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, fullName: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient()
  const hasToken = Boolean(getAccessToken())

  const { data: user = null, isLoading } = useQuery<User | null>({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      if (!getAccessToken()) return null
      try {
        return await veritasApi.getMe()
      } catch {
        clearTokens()
        return null
      }
    },
    enabled: hasToken,
    retry: false,
  })

  const login = async (email: string, password: string) => {
    const tokens = await veritasApi.login({ email, password })
    setTokens(tokens)
    await queryClient.invalidateQueries({ queryKey: ['auth', 'me'] })
  }

  const register = async (email: string, fullName: string, password: string) => {
    await veritasApi.register({ email, full_name: fullName, password })
    await login(email, password)
  }

  const logout = async () => {
    try {
      await veritasApi.logout(getRefreshToken())
    } catch {
      // ignore network error on logout
    } finally {
      clearTokens()
      queryClient.clear()
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: hasToken && isLoading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
