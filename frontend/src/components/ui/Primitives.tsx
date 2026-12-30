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
        'glass-surface rounded-2xl p-5 transition-colors duration-200',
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
  const [glow, setGlow] = useState({ x: 50, y: 50, active: false })

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    const rx = (0.5 - py) * 7
    const ry = (px - 0.5) * 7
    setTransform(`rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(6px)`)
    setGlow({ x: px * 100, y: py * 100, active: true })
  }

  const handleLeave = () => {
    setTransform('rotateX(0deg) rotateY(0deg) translateZ(0px)')
    setGlow((g) => ({ ...g, active: false }))
  }

  return (
    <div className="perspective-1200">
      <div
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ transform }}
        className={clsx(
          'glass-surface preserve-3d group relative overflow-hidden rounded-2xl p-6 transition-transform duration-200 ease-out hover:border-blue-400/35',
          className
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(280px circle at ${glow.x}% ${glow.y}%, rgba(99, 102, 241, 0.16), transparent 65%)`,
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
      'bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:via-indigo-500 hover:to-violet-500 text-white shadow-[0_6px_24px_-8px_rgba(79,70,229,0.75),inset_0_1px_0_rgba(255,255,255,0.22)] border border-indigo-400/30 disabled:opacity-45 disabled:cursor-not-allowed',
    secondary:
      'bg-slate-900/75 hover:bg-slate-800/85 text-slate-100 border border-slate-700/80 hover:border-slate-500/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] disabled:opacity-45 disabled:cursor-not-allowed',
    ghost: 'hover:bg-slate-800/60 text-slate-300 hover:text-white disabled:opacity-45',
    danger:
      'bg-rose-600/20 hover:bg-rose-600/35 text-rose-200 border border-rose-500/40 disabled:opacity-45',
  }
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500/40 active:scale-[0.98]',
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
    Supported: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    verified: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    supporting: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    completed: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    Refuted: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
    Contradicted: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
    contradicting: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
    rejected: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
    failed: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
    'Partially Supported': 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    disputed: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    under_review: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    awaiting_agents: 'bg-violet-500/15 text-violet-300 border-violet-400/30',
    submitted: 'bg-blue-500/15 text-blue-300 border-blue-400/30',
    processing: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
    Pending: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
    pending: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
    Inconclusive: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
    unverified: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
    neutral: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  }
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide capitalize',
        palette[status] || 'bg-slate-500/15 text-slate-300 border-slate-500/30'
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
    connected: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    not_connected: 'bg-violet-500/15 text-violet-300 border-violet-400/30',
    error: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
  }
  const dotStyle = {
    connected: 'bg-emerald-400',
    not_connected: 'bg-violet-400',
    error: 'bg-rose-400',
  }
  const badgeLabel = {
    connected: 'Connected',
    not_connected: 'Not Connected',
    error: 'Error',
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-violet-400/25 bg-gradient-to-br from-violet-950/45 via-obsidian-850/80 to-indigo-950/35 p-4 backdrop-blur-xl">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-violet-400/30 bg-violet-500/15 text-violet-300">
          <PlugZap className="h-4.5 w-4.5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-violet-100">
            External Agent Service Not Connected
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-300/85">
            Queries are validated and persisted with full configuration, source provenance, and
            audit trails. Autonomous verification awaits external registration for:{' '}
            <span className="font-mono text-violet-200">{missingRoles.join(', ')}</span>.
          </p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
            {list.map((agent) => (
              <div
                key={agent.role}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-700/60 bg-obsidian-950/65 px-3 py-2"
              >
                <span className="truncate text-xs font-medium text-slate-200">{agent.label}</span>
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
    <div className="flex items-center justify-center gap-2.5 py-16 text-sm text-slate-400">
      <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
      <span>{label}</span>
    </div>
  )
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-rose-500/35 bg-rose-950/35 p-4 text-sm text-rose-200 backdrop-blur-md">
      <AlertTriangle className="h-5 w-5 shrink-0 text-rose-400" />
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
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700/80 bg-obsidian-900/45 px-6 py-12 text-center">
      <p className="text-sm font-medium text-slate-200">{title}</p>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
