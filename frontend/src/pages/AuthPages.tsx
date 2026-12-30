import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ShieldCheck } from 'lucide-react'
import { Button, Card, ErrorState } from '@/components/ui/Primitives'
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
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-8 flex items-center justify-center gap-2 text-lg font-semibold text-slate-900"
        >
          <ShieldCheck className="h-6 w-6 text-blue-600" />
          VERITAS <span className="text-blue-600">AI</span>
        </Link>
        <Card>
          <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </Card>
      </div>
    </div>
  )
}

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)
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
    <AuthShell title="Sign in" subtitle="Access your verification workspace">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {serverError && <ErrorState message={serverError} />}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">Email</label>
          <input
            type="email"
            {...register('email')}
            className={inputClass}
            placeholder="researcher@veritas.ai"
          />
          {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-medium text-slate-700">Password</label>
            <Link to="/forgot-password" className="text-xs text-blue-600 hover:underline">
              Forgot password?
            </Link>
          </div>
          <input type="password" {...register('password')} className={inputClass} />
          {errors.password && (
            <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
          )}
        </div>
        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>
      <p className="mt-5 text-center text-xs text-slate-500">
        No account yet?{' '}
        <Link to="/register" className="font-medium text-blue-600 hover:underline">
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
    <AuthShell title="Create account" subtitle="Start verifying claims with provenance">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {serverError && <ErrorState message={serverError} />}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">Full Name</label>
          <input
            type="text"
            {...register('full_name')}
            className={inputClass}
            placeholder="Dr. Ada Lovelace"
          />
          {errors.full_name && (
            <p className="mt-1 text-xs text-rose-600">{errors.full_name.message}</p>
          )}
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">Email</label>
          <input type="email" {...register('email')} className={inputClass} />
          {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">Password</label>
          <input type="password" {...register('password')} className={inputClass} />
          {errors.password && (
            <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
          )}
        </div>
        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </Button>
      </form>
      <p className="mt-5 text-center text-xs text-slate-500">
        Already registered?{' '}
        <Link to="/login" className="font-medium text-blue-600 hover:underline">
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
        <div className="space-y-4 text-sm text-slate-600">
          <p>
            If an account exists for that email, contact your system administrator or use Settings
            while signed in to rotate your password.
          </p>
          <Link to="/login" className="block text-center font-medium text-blue-600 hover:underline">
            Back to Sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(() => setSubmitted(true))} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">Email</label>
            <input type="email" {...register('email')} className={inputClass} />
            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
          </div>
          <Button type="submit" className="w-full">
            Continue
          </Button>
        </form>
      )}
    </AuthShell>
  )
}
