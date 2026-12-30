import React from 'react'
import { AlertTriangle, Loader2, PlugZap } from 'lucide-react'
import { clsx } from 'clsx'

export function Card({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={clsx(
        'rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm',
        className
      )}
    >
      {children}
    </div>
  )
}

export function Button({
  children,
  variant = 'primary',
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
}) {
  const styles = {
    primary:
      'bg-blue-600 hover:bg-blue-700 text-white shadow-sm disabled:opacity-50',
    secondary:
      'bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-sm disabled:opacity-50',
    ghost: 'hover:bg-slate-100 text-slate-600',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm disabled:opacity-50',
  }
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/30',
        styles[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const palette: Record<string, string> = {
    Supported: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    supporting: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Refuted: 'bg-rose-50 text-rose-700 border-rose-200',
    Contradicted: 'bg-rose-50 text-rose-700 border-rose-200',
    contradicting: 'bg-rose-50 text-rose-700 border-rose-200',
    rejected: 'bg-rose-50 text-rose-700 border-rose-200',
    failed: 'bg-rose-50 text-rose-700 border-rose-200',
    'Partially Supported': 'bg-amber-50 text-amber-700 border-amber-200',
    disputed: 'bg-amber-50 text-amber-700 border-amber-200',
    awaiting_agents: 'bg-violet-50 text-violet-700 border-violet-200',
    processing: 'bg-blue-50 text-blue-700 border-blue-200',
    Pending: 'bg-slate-100 text-slate-700 border-slate-200',
    pending: 'bg-slate-100 text-slate-700 border-slate-200',
    Inconclusive: 'bg-slate-100 text-slate-700 border-slate-200',
    unverified: 'bg-slate-100 text-slate-700 border-slate-200',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  }
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        palette[status] || 'bg-slate-100 text-slate-700 border-slate-200'
      )}
    >
      {status.replace(/_/g, ' ')}
    </span>
  )
}

export function AgentDisconnectedBanner({
  missingRoles = ['researcher', 'adversarial_challenger', 'evidence_verification'],
}: {
  missingRoles?: string[]
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-violet-200 bg-violet-50/80 p-4 text-sm text-violet-900 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <PlugZap className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" />
        <div>
          <p className="font-medium text-violet-950">External Agent Service Not Connected</p>
          <p className="mt-0.5 text-xs text-violet-700">
            VERITAS AI infrastructure is active and storing queries, claims, evidence, and audit
            trails. Autonomous reasoning awaits external registration for:{' '}
            <span className="font-mono font-medium text-violet-900">{missingRoles.join(', ')}</span>.
          </p>
        </div>
      </div>
    </div>
  )
}

export function LoadingState({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
      <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
      <span>{label}</span>
    </div>
  )
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
      <AlertTriangle className="h-5 w-5 shrink-0 text-rose-600" />
      <span>{message}</span>
    </div>
  )
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center">
      <p className="text-sm font-medium text-slate-800">{title}</p>
      <p className="mt-1 max-w-md text-xs text-slate-500">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
