import React, { createContext, useContext, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from '@/services/apiClient'
import { veritasApi } from '@/services/veritasApi'
import type { User } from '@/types/api'

export interface RegisterPayload {
  email: string
  firstName: string
  lastName: string
  phoneNumber?: string
  password: string
}

interface AuthContextValue {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  loginWithGoogle: (credential: string) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient()
  const [hasToken, setHasToken] = useState(() => Boolean(getAccessToken()))

  const { data: user = null, isLoading } = useQuery<User | null>({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      if (!getAccessToken()) return null
      try {
        return await veritasApi.getMe()
      } catch {
        clearTokens()
        setHasToken(false)
        return null
      }
    },
    enabled: hasToken,
    retry: false,
  })

  const login = async (email: string, password: string) => {
    const tokens = await veritasApi.login({ email, password })
    setTokens(tokens)
    setHasToken(true)
    const me = await veritasApi.getMe()
    queryClient.setQueryData(['auth', 'me'], me)
  }

  const loginWithGoogle = async (credential: string) => {
    const tokens = await veritasApi.googleAuth(credential)
    setTokens(tokens)
    setHasToken(true)
    const me = await veritasApi.getMe()
    queryClient.setQueryData(['auth', 'me'], me)
  }

  const register = async (payload: RegisterPayload) => {
    const fullName = `${payload.firstName} ${payload.lastName}`.trim()
    await veritasApi.register({
      email: payload.email,
      full_name: fullName,
      first_name: payload.firstName.trim(),
      last_name: payload.lastName.trim(),
      phone_number: payload.phoneNumber?.trim() || undefined,
      password: payload.password,
    })
    await login(payload.email, payload.password)
  }

  const logout = async () => {
    try {
      await veritasApi.logout(getRefreshToken())
    } catch {
      // ignore network error on logout
    } finally {
      clearTokens()
      setHasToken(false)
      queryClient.setQueryData(['auth', 'me'], null)
      queryClient.clear()
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: hasToken && isLoading && !user,
        isAuthenticated: Boolean(user),
        login,
        loginWithGoogle,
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
