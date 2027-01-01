import React, { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react'
import { HeroVerification3D } from '@/components/3d/HeroVerification3D'
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton'
import { Button, ErrorState } from '@/components/ui/Primitives'
import { VeritasLogo } from '@/components/ui/VeritasLogo'
import { useAuth } from '@/hooks/useAuth'
import { ApiError } from '@/services/apiClient'

const COUNTRY_CODES = [
  { code: '+91', label: 'IN +91' },
  { code: '+1', label: 'US +1' },
  { code: '+44', label: 'UK +44' },
  { code: '+61', label: 'AU +61' },
  { code: '+49', label: 'DE +49' },
  { code: '+65', label: 'SG +65' },
  { code: '+971', label: 'AE +971' },
]

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

const registerSchema = z
  .object({
    first_name: z.string().trim().min(1, 'First name is required').max(75),
    last_name: z.string().trim().min(1, 'Last name is required').max(75),
    phone_number: z
      .string()
      .trim()
      .min(7, 'Enter a valid contact number')
      .max(20, 'Contact number is too long')
      .regex(/^[0-9\s\-()]+$/, 'Digits, spaces, hyphens, and parentheses only'),
    email: z.string().trim().email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters').max(128),
    confirm_password: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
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
    <div className="relative flex min-h-screen bg-[#f6f8fc] text-slate-900">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-veritas-grid opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-32 top-0 h-[500px] w-[500px] rounded-full bg-blue-300/25 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -right-32 bottom-0 h-[500px] w-[500px] rounded-full bg-violet-300/25 blur-[120px]"
      />

      {/* Left Brand & 3D Showcase Column (Desktop) */}
      <div className="relative hidden flex-1 flex-col justify-between border-r border-slate-200/80 bg-white/70 p-10 backdrop-blur-xl lg:flex">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="Back to home">
            <VeritasLogo />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to website
          </Link>
        </div>

        <div className="my-auto py-8">
          <HeroVerification3D compact />
          <div className="mx-auto mt-6 max-w-md text-center">
            <h2 className="text-xl font-semibold text-slate-900">
              Evidence-driven consensus, engineered for accountability.
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Protected by Argon2id password hashing, rotating JWT refresh tokens, and immutable
              security audit trails.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-6 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
            Argon2id Security
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-violet-600" />
            Refresh-Token Rotation
          </span>
        </div>
      </div>

      {/* Right Form Column */}
      <div className="relative z-10 flex flex-1 items-center justify-center px-5 py-10">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-[460px]"
        >
          <Link to="/" className="mb-7 flex justify-center lg:hidden">
            <VeritasLogo />
          </Link>

          <div className="glass-surface rounded-3xl p-7 sm:p-9">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
            <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: '', color: 'bg-slate-200' }
  let score = 0
  if (pw.length >= 8) score += 1
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1
  if (/[0-9]/.test(pw)) score += 1
  if (/[^A-Za-z0-9]/.test(pw)) score += 1

  if (score <= 1) return { score: 25, label: 'Weak', color: 'bg-rose-500' }
  if (score === 2) return { score: 50, label: 'Fair', color: 'bg-amber-500' }
  if (score === 3) return { score: 75, label: 'Good', color: 'bg-blue-500' }
  return { score: 100, label: 'Strong', color: 'bg-emerald-500' }
}

export function LoginPage() {
  const { login, loginWithGoogle } = useAuth()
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
          <label className="mb-1.5 block text-xs font-medium text-slate-700">Email Address</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              {...register('email')}
              className="veritas-input pl-10"
              placeholder="name@example.com"
              autoComplete="email"
            />
          </div>
          {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-medium text-slate-700">Password</label>
            <Link to="/forgot-password" className="text-xs font-medium text-blue-600 hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              {...register('password')}
              className="veritas-input pl-10 pr-10"
              placeholder="Enter your password"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-700"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
          )}
        </div>
        <Button type="submit" disabled={isSubmitting} className="mt-2 w-full py-2.5">
          {isSubmitting ? 'Signing in...' : 'Sign In'}
        </Button>

        <div className="relative my-2 flex items-center">
          <div className="flex-grow border-t border-slate-200" />
          <span className="mx-3 text-[11px] uppercase tracking-wider text-slate-400">or</span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        <GoogleSignInButton
          mode="signin_with"
          onCredential={async (credential) => {
            setServerError(null)
            await loginWithGoogle(credential)
            navigate('/dashboard')
          }}
          onError={(msg) => setServerError(msg)}
        />
      </form>
      <p className="mt-6 text-center text-xs text-slate-500">
        No account yet?{' '}
        <Link to="/register" className="font-medium text-blue-600 hover:underline">
          Create one
        </Link>
      </p>
    </AuthShell>
  )
}

export function RegisterPage() {
  const { register: registerUser, loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const [countryCode, setCountryCode] = useState('+91')
  const [serverError, setServerError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof registerSchema>>({ resolver: zodResolver(registerSchema) })

  const passwordValue = watch('password') || ''
  const strength = useMemo(() => getPasswordStrength(passwordValue), [passwordValue])

  const onSubmit = async (values: z.infer<typeof registerSchema>) => {
    setServerError(null)
    try {
      await registerUser({
        email: values.email,
        firstName: values.first_name,
        lastName: values.last_name,
        phoneNumber: `${countryCode} ${values.phone_number.trim()}`,
        password: values.password,
      })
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
    <AuthShell
      title="Create your account"
      subtitle="Start verifying claims with traceable provenance"
    >
      <div className="mb-4">
        <GoogleSignInButton
          mode="signup_with"
          onCredential={async (credential) => {
            setServerError(null)
            await loginWithGoogle(credential)
            navigate('/dashboard')
          }}
          onError={(msg) => setServerError(msg)}
        />
        <div className="relative mt-4 flex items-center">
          <div className="flex-grow border-t border-slate-200" />
          <span className="mx-3 text-[11px] uppercase tracking-wider text-slate-400">
            or sign up with email
          </span>
          <div className="flex-grow border-t border-slate-200" />
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {serverError && <ErrorState message={serverError} />}

        {/* First Name & Last Name */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">First Name</label>
            <div className="relative">
              <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                {...register('first_name')}
                className="veritas-input pl-10"
                placeholder="First name"
                autoComplete="given-name"
              />
            </div>
            {errors.first_name && (
              <p className="mt-1 text-xs text-rose-600">{errors.first_name.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">Last Name</label>
            <div className="relative">
              <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                {...register('last_name')}
                className="veritas-input pl-10"
                placeholder="Last name"
                autoComplete="family-name"
              />
            </div>
            {errors.last_name && (
              <p className="mt-1 text-xs text-rose-600">{errors.last_name.message}</p>
            )}
          </div>
        </div>

        {/* Contact Number */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">Contact Number</label>
          <div className="flex gap-2">
            <select
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              aria-label="Country code"
              className="veritas-input w-24 shrink-0 px-2.5 text-xs font-medium"
            >
              {COUNTRY_CODES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
            <div className="relative flex-1">
              <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="tel"
                {...register('phone_number')}
                className="veritas-input pl-10"
                placeholder="Phone number"
                autoComplete="tel-national"
              />
            </div>
          </div>
          {errors.phone_number && (
            <p className="mt-1 text-xs text-rose-600">{errors.phone_number.message}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">Email Address</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              {...register('email')}
              className="veritas-input pl-10"
              placeholder="name@example.com"
              autoComplete="email"
            />
          </div>
          {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
        </div>

        {/* Password + Strength Meter */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">Password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              {...register('password')}
              className="veritas-input pl-10 pr-10"
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-700"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {passwordValue.length > 0 && (
            <div className="mt-2 flex items-center gap-2.5">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${strength.color}`}
                  style={{ width: `${strength.score}%` }}
                />
              </div>
              <span className="text-[11px] font-medium text-slate-500">{strength.label}</span>
            </div>
          )}
          {errors.password && (
            <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            Confirm Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type={showConfirm ? 'text' : 'password'}
              {...register('confirm_password')}
              className="veritas-input pl-10 pr-10"
              placeholder="Re-enter your password"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              aria-label={showConfirm ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-700"
            >
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.confirm_password && (
            <p className="mt-1 text-xs text-rose-600">{errors.confirm_password.message}</p>
          )}
        </div>

        <Button type="submit" disabled={isSubmitting} className="mt-2 w-full py-2.5">
          {isSubmitting ? 'Creating account...' : 'Create Account'}
        </Button>

        <p className="text-center text-[11px] leading-relaxed text-slate-400">
          Your credentials are secured with Argon2id hashing and never shared.
        </p>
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
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <p className="leading-relaxed">
              If an account exists for that email, contact your system administrator or rotate your
              password from Settings while signed in.
            </p>
          </div>
          <Link to="/login" className="block text-center text-xs font-medium text-blue-600 hover:underline">
            Back to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(() => setSubmitted(true))} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">Email Address</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                {...register('email')}
                className="veritas-input pl-10"
                placeholder="name@example.com"
              />
            </div>
            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
          </div>
          <Button type="submit" className="w-full py-2.5">
            Continue
          </Button>
          <Link to="/login" className="block text-center text-xs text-slate-500 hover:text-slate-900">
            Back to Sign In
          </Link>
        </form>
      )}
    </AuthShell>
  )
}
