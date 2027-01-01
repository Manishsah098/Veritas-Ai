import { useEffect, useRef, useState } from 'react'

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string
            callback: (response: { credential?: string }) => void
            auto_select?: boolean
            cancel_on_tap_outside?: boolean
          }) => void
          renderButton: (
            parent: HTMLElement,
            options: {
              type?: 'standard' | 'icon'
              theme?: 'outline' | 'filled_blue' | 'filled_black'
              size?: 'large' | 'medium' | 'small'
              text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin'
              shape?: 'rectangular' | 'pill' | 'circle' | 'square'
              width?: number
            }
          ) => void
        }
      }
    }
  }
}

const GSI_SCRIPT_ID = 'google-identity-services-script'
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''

function loadGsiScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) {
      resolve()
      return
    }
    const existing = document.getElementById(GSI_SCRIPT_ID) as HTMLScriptElement | null
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener('error', () => reject(new Error('Failed to load Google script')), {
        once: true,
      })
      return
    }
    const script = document.createElement('script')
    script.id = GSI_SCRIPT_ID
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Google Identity Services'))
    document.head.appendChild(script)
  })
}

export function GoogleSignInButton({
  mode = 'signup_with',
  onCredential,
  onError,
}: {
  mode?: 'signin_with' | 'signup_with' | 'continue_with'
  onCredential: (credential: string) => Promise<void>
  onError: (message: string) => void
}) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [notConfiguredNotice, setNotConfiguredNotice] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return
    let active = true

    loadGsiScript()
      .then(() => {
        if (!active || !containerRef.current || !window.google?.accounts?.id) return
        containerRef.current.innerHTML = ''
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (response) => {
            if (!response.credential) {
              onError('Google sign-in did not return a credential.')
              return
            }
            setBusy(true)
            try {
              await onCredential(response.credential)
            } catch (err) {
              onError(
                err instanceof Error ? err.message : 'Google authentication failed. Please try again.'
              )
            } finally {
              setBusy(false)
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        })
        const width = Math.min(Math.max(containerRef.current.offsetWidth || 360, 240), 400)
        window.google.accounts.id.renderButton(containerRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: mode,
          shape: 'rectangular',
          width,
        })
      })
      .catch(() => {
        if (active) onError('Unable to load Google Sign-In script.')
      })

    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode])

  if (!GOOGLE_CLIENT_ID) {
    return (
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => setNotConfiguredNotice(true)}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
        >
          <GoogleIcon />
          <span>{mode === 'signin_with' ? 'Sign in with Google' : 'Sign up with Google'}</span>
        </button>
        {notConfiguredNotice && (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-800">
            Google OAuth is ready to activate: set{' '}
            <code className="font-mono font-semibold">GOOGLE_CLIENT_ID</code> (backend) and{' '}
            <code className="font-mono font-semibold">VITE_GOOGLE_CLIENT_ID</code> (frontend) in
            your environment variables.
          </p>
        )}
      </div>
    )
  }

  return (
    <div className={busy ? 'pointer-events-none opacity-60' : ''}>
      <div ref={containerRef} className="flex min-h-[44px] w-full items-center justify-center" />
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  )
}
