import React, { useState } from 'react'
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
        'glass-surface rounded-2xl p-5 transition-all duration-200',
        className
      )}
    >
      {children}
    </div>
  )
}

export function TiltCard3D({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const [transform, setTransform] = useState('rotateX(0deg) rotateY(0deg)')
  const [glow, setGlow] = useState({ x: 50, y: 50 })

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    const rx = (0.5 - py) * 7
    const ry = (px - 0.5) * 7
    setTransform(`rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(6px)`)
    setGlow({ x: px * 100, y: py * 100 })
  }

  const handleLeave = () => {
    setTransform('rotateX(0deg) rotateY(0deg) translateZ(0px)')
  }

  return (
    <div className="perspective-1200">
      <div
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ transform }}
        className={clsx(
          'glass-surface preserve-3d group relative overflow-hidden rounded-2xl p-6 transition-transform duration-200 ease-out hover:border-blue-300',
          className
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(280px circle at ${glow.x}% ${glow.y}%, rgba(59, 130, 246, 0.1), transparent 65%)`,
          }}
        />
        <div className="relative z-10">{children}</div>
      </div>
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
      'bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:via-indigo-500 hover:to-violet-500 text-white shadow-[0_6px_20px_-6px_rgba(79,70,229,0.5),inset_0_1px_0_rgba(255,255,255,0.22)] border border-indigo-500/20 disabled:opacity-45 disabled:cursor-not-allowed',
    secondary:
      'bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 hover:border-slate-400 shadow-sm disabled:opacity-45 disabled:cursor-not-allowed',
    ghost: 'hover:bg-slate-100 text-slate-600 hover:text-slate-900 disabled:opacity-45',
    danger:
      'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 disabled:opacity-45',
  }
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500/30 active:scale-[0.98]',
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
    under_review: 'bg-amber-50 text-amber-700 border-amber-200',
    awaiting_agents: 'bg-violet-50 text-violet-700 border-violet-200',
    submitted: 'bg-blue-50 text-blue-700 border-blue-200',
    processing: 'bg-sky-50 text-sky-700 border-sky-200',
    Pending: 'bg-slate-100 text-slate-700 border-slate-200',
    pending: 'bg-slate-100 text-slate-700 border-slate-200',
    Inconclusive: 'bg-slate-100 text-slate-700 border-slate-200',
    unverified: 'bg-slate-100 text-slate-700 border-slate-200',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  }
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide capitalize',
        palette[status] || 'bg-slate-100 text-slate-700 border-slate-200'
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-85" />
      {status.replace(/_/g, ' ')}
    </span>
  )
}

export function AgentDisconnectedBanner({
  missingRoles = ['researcher', 'adversarial_challenger', 'evidence_verification'],
  agents,
}: {
  missingRoles?: string[]
  agents?: Array<{
    role: string
    label: string
    status: 'connected' | 'not_connected' | 'error'
    detail: string
  }>
}) {
  const defaultAgents = [
    {
      role: 'researcher',
      label: 'Researcher Agent',
      status: 'not_connected' as const,
      detail: 'Awaiting external registration',
    },
    {
      role: 'adversarial_challenger',
      label: 'Adversarial Challenger Agent',
      status: 'not_connected' as const,
      detail: 'Awaiting external registration',
    },
    {
      role: 'evidence_verification',
      label: 'Evidence Verification Agent',
      status: 'not_connected' as const,
      detail: 'Awaiting external registration',
    },
  ]
  const list = agents && agents.length > 0 ? agents : defaultAgents

  const badgeStyle = {
    connected: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    not_connected: 'bg-violet-50 text-violet-700 border-violet-200',
    error: 'bg-rose-50 text-rose-700 border-rose-200',
  }
  const dotStyle = {
    connected: 'bg-emerald-500',
    not_connected: 'bg-violet-500',
    error: 'bg-rose-500',
  }
  const badgeLabel = {
    connected: 'Connected',
    not_connected: 'Not Connected',
    error: 'Error',
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50/90 via-white/95 to-indigo-50/80 p-4 shadow-sm backdrop-blur-xl">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-violet-200 bg-violet-100/80 text-violet-700">
          <PlugZap className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-violet-950">
            External Agent Service Not Connected
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
            Queries are validated and persisted with full configuration, source provenance, and
            audit trails. Autonomous verification awaits external registration for:{' '}
            <span className="font-mono font-medium text-violet-800">{missingRoles.join(', ')}</span>.
          </p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
            {list.map((agent) => (
              <div
                key={agent.role}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm"
              >
                <span className="truncate text-xs font-medium text-slate-800">{agent.label}</span>
                <span
                  className={clsx(
                    'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium',
                    badgeStyle[agent.status]
                  )}
                >
                  <span className={clsx('h-1.5 w-1.5 rounded-full', dotStyle[agent.status])} />
                  {badgeLabel[agent.status]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function LoadingState({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-16 text-sm text-slate-500">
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
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center">
      <p className="text-sm font-medium text-slate-800">{title}</p>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
