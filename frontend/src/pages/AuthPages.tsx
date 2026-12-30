import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react'
import { HeroVerification3D } from '@/components/3d/HeroVerification3D'
import { Button, ErrorState } from '@/components/ui/Primitives'
import { VeritasLogo } from '@/components/ui/VeritasLogo'
import { useAuth } from '@/hooks/useAuth'
import { ApiError } from '@/services/apiClient'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

const registerSchema = z.object({
  full_name: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

const forgotSchema = z.object({
  email: z.string().email('Enter a valid email address'),
})

function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  return (
    <div className="relative flex min-h-screen bg-obsidian-950 text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-veritas-grid opacity-45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-32 top-0 h-[500px] w-[500px] rounded-full bg-blue-600/15 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -right-32 bottom-0 h-[500px] w-[500px] rounded-full bg-violet-600/15 blur-[120px]"
      />

      {/* Left Brand & 3D Showcase Column (Desktop) */}
      <div className="relative hidden flex-1 flex-col justify-between border-r border-slate-800/70 bg-obsidian-900/45 p-10 lg:flex">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="Back to home">
            <VeritasLogo />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to website
          </Link>
        </div>

        <div className="my-auto py-8">
          <HeroVerification3D compact />
          <div className="mx-auto mt-6 max-w-md text-center">
            <h2 className="text-xl font-semibold text-white">
              Evidence-driven consensus, engineered for accountability.
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Protected by Argon2id password hashing, rotating JWT refresh tokens, and immutable
              security audit trails.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-6 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-blue-400" />
            Argon2id Security
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-violet-400" />
            Refresh-Token Rotation
          </span>
        </div>
      </div>

      {/* Right Form Column */}
      <div className="relative z-10 flex flex-1 items-center justify-center px-5 py-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <Link to="/" className="mb-8 flex justify-center lg:hidden">
            <VeritasLogo />
          </Link>

          <div className="glass-surface rounded-3xl p-7 sm:p-8">
            <h1 className="text-2xl font-semibold tracking-tight text-white">{title}</h1>
            <p className="mt-1.5 text-sm text-slate-400">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

const PasswordInput = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & {
    show: boolean
    onToggle: () => void
  }
>(({ show, onToggle, ...props }, ref) => {
  return (
    <div className="relative">
      <input
        {...props}
        ref={ref}
        type={show ? 'text' : 'password'}
        className="veritas-input pr-10"
      />
      <button
        type="button"
        onClick={onToggle}
        aria-label={show ? 'Hide password' : 'Show password'}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-200"
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  )
})
PasswordInput.displayName = 'PasswordInput'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (values: z.infer<typeof loginSchema>) => {
    setServerError(null)
    try {
      await login(values.email, values.password)
      navigate('/dashboard')
    } catch (err) {
      setServerError(
        err instanceof ApiError
          ? err.message
          : 'Cannot reach backend API. Make sure the backend server is running on port 8000.'
      )
    }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to access your verification workspace">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {serverError && <ErrorState message={serverError} />}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">Email</label>
          <input
            type="email"
            {...register('email')}
            className="veritas-input"
            placeholder="researcher@veritas.ai"
            autoComplete="email"
          />
          {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>}
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-medium text-slate-300">Password</label>
            <Link to="/forgot-password" className="text-xs text-blue-400 hover:text-blue-300">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              {...register('password')}
              className="veritas-input pr-10"
              placeholder="Enter your password"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-200"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>
          )}
        </div>
        <Button type="submit" disabled={isSubmitting} className="mt-2 w-full py-2.5">
          {isSubmitting ? 'Signing in...' : 'Sign In'}
        </Button>
      </form>
      <p className="mt-6 text-center text-xs text-slate-400">
        No account yet?{' '}
        <Link to="/register" className="font-medium text-blue-400 hover:text-blue-300">
          Create one
        </Link>
      </p>
    </AuthShell>
  )
}

export function RegisterPage() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof registerSchema>>({ resolver: zodResolver(registerSchema) })

  const onSubmit = async (values: z.infer<typeof registerSchema>) => {
    setServerError(null)
    try {
      await registerUser(values.email, values.full_name, values.password)
      navigate('/dashboard')
    } catch (err) {
      setServerError(
        err instanceof ApiError
          ? err.message
          : 'Cannot reach backend API. Make sure the backend server is running on port 8000.'
      )
    }
  }

  return (
    <AuthShell title="Create account" subtitle="Start verifying claims with traceable provenance">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {serverError && <ErrorState message={serverError} />}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">Full Name</label>
          <input
            type="text"
            {...register('full_name')}
            className="veritas-input"
            placeholder="Dr. Ada Lovelace"
            autoComplete="name"
          />
          {errors.full_name && (
            <p className="mt-1 text-xs text-rose-400">{errors.full_name.message}</p>
          )}
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">Email</label>
          <input
            type="email"
            {...register('email')}
            className="veritas-input"
            placeholder="researcher@veritas.ai"
            autoComplete="email"
          />
          {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>}
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">Password</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              {...register('password')}
              className="veritas-input pr-10"
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-200"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>
          )}
        </div>
        <Button type="submit" disabled={isSubmitting} className="mt-2 w-full py-2.5">
          {isSubmitting ? 'Creating account...' : 'Create Account'}
        </Button>
      </form>
      <p className="mt-6 text-center text-xs text-slate-400">
        Already registered?{' '}
        <Link to="/login" className="font-medium text-blue-400 hover:text-blue-300">
          Sign in
        </Link>
      </p>
    </AuthShell>
  )
}

export function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof forgotSchema>>({ resolver: zodResolver(forgotSchema) })

  return (
    <AuthShell
      title="Reset password"
      subtitle="Request a password reset from your workspace administrator"
    >
      {submitted ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-emerald-400/30 bg-emerald-950/30 p-4 text-sm text-emerald-200">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            <p className="leading-relaxed">
              If an account exists for that email, contact your system administrator or rotate your
              password from Settings while signed in.
            </p>
          </div>
          <Link to="/login" className="block text-center text-xs font-medium text-blue-400 hover:text-blue-300">
            Back to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(() => setSubmitted(true))} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Email</label>
            <input
              type="email"
              {...register('email')}
              className="veritas-input"
              placeholder="researcher@veritas.ai"
            />
            {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>}
          </div>
          <Button type="submit" className="w-full py-2.5">
            Continue
          </Button>
          <Link to="/login" className="block text-center text-xs text-slate-400 hover:text-white">
            Back to Sign In
          </Link>
        </form>
      )}
    </AuthShell>
  )
}
