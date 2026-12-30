import type { TokenResponse } from '@/types/api'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'

const ACCESS_KEY = 'veritas_access_token'
const REFRESH_KEY = 'veritas_refresh_token'

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_KEY)
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_KEY)
}

export function setTokens(tokens: TokenResponse): void {
  localStorage.setItem(ACCESS_KEY, tokens.access_token)
  localStorage.setItem(REFRESH_KEY, tokens.refresh_token)
}

export function clearTokens(): void {
  localStorage.removeItem(ACCESS_KEY)
  localStorage.removeItem(REFRESH_KEY)
}

export class ApiError extends Error {
  status: number
  code: string
  details: unknown

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
  }
}

let refreshPromise: Promise<boolean> | null = null

async function tryRefreshTokens(): Promise<boolean> {
  const refreshToken = getRefreshToken()
  if (!refreshToken) return false

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: refreshToken }),
        })
        if (!res.ok) {
          clearTokens()
          return false
        }
        const data: TokenResponse = await res.json()
        setTokens(data)
        return true
      } catch {
        clearTokens()
        return false
      } finally {
        refreshPromise = null
      }
    })()
  }
  return refreshPromise
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  retry = true
): Promise<T> {
  const token = getAccessToken()
  const headers = new Headers(options.headers || {})
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  })

  if (res.status === 401 && retry && !path.startsWith('/auth/')) {
    const refreshed = await tryRefreshTokens()
    if (refreshed) {
      return apiRequest<T>(path, options, false)
    }
  }

  if (!res.ok) {
    let code = 'api_error'
    let message =
      res.status >= 500
        ? `Server error (${res.status}): Backend API or database is unavailable.`
        : `Request failed with status ${res.status}`
    let details: unknown = undefined
    try {
      const payload = await res.json()
      if (payload?.error) {
        code = payload.error.code || code
        message = payload.error.message || message
        details = payload.error.details
      }
    } catch {
      // keep default message
    }
    throw new ApiError(res.status, code, message, details)
  }

  if (res.status === 204) {
    return undefined as T
  }
  return res.json() as Promise<T>
}
