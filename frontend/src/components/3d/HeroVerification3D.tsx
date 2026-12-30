import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  CheckCircle2,
  Cpu,
  FileText,
  GitBranch,
  Scale,
  Search,
  ShieldCheck,
} from 'lucide-react'

const particles = [
  { x: '12%', y: '18%', size: 3, delay: 0 },
  { x: '86%', y: '22%', size: 4, delay: 0.6 },
  { x: '78%', y: '78%', size: 3, delay: 1.2 },
  { x: '18%', y: '80%', size: 2.5, delay: 1.8 },
  { x: '50%', y: '8%', size: 3, delay: 0.9 },
  { x: '92%', y: '52%', size: 2.5, delay: 1.5 },
]

export function HeroVerification3D({ compact = false }: { compact?: boolean }) {
  const [tilt, setTilt] = useState({ rx: 4, ry: -6 })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 16,
    })
  }

  const resetTilt = () => setTilt({ rx: 4, ry: -6 })

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      className={`perspective-1200 relative mx-auto w-full select-none ${
        compact ? 'h-[360px] max-w-[440px]' : 'h-[440px] max-w-[560px] sm:h-[500px]'
      }`}
    >
      {/* Ambient radial halos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600/20 blur-[90px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[62%] top-[36%] h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/20 blur-[80px]"
      />

      {/* Ambient floating particles */}
      {particles.map((p, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          initial={{ opacity: 0.25, y: 0 }}
          animate={{ opacity: [0.25, 0.9, 0.25], y: [-6, 6, -6] }}
          transition={{ duration: 4.5 + i * 0.4, repeat: Infinity, delay: p.delay }}
          style={{ left: p.x, top: p.y, width: p.size, height: p.size }}
          className="pointer-events-none absolute rounded-full bg-blue-300 shadow-[0_0_10px_rgba(96,165,250,0.9)]"
        />
      ))}

      {/* 3D Tilting Stage */}
      <div
        style={{
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
        }}
        className="preserve-3d relative h-full w-full transition-transform duration-300 ease-out"
      >
        {/* Back glass orbital plane */}
        <div
          style={{ transform: 'translateZ(-40px)' }}
          className="absolute inset-4 rounded-[28px] border border-slate-700/40 bg-gradient-to-br from-blue-950/30 via-obsidian-900/45 to-violet-950/25 shadow-[0_30px_80px_-20px_rgba(2,6,23,0.9)] backdrop-blur-md"
        >
          <div className="bg-veritas-grid h-full w-full rounded-[28px] opacity-60" />
        </div>

        {/* SVG Connection Network */}
        <svg
          viewBox="0 0 560 500"
          className="pointer-events-none absolute inset-0 h-full w-full"
          style={{ transform: 'translateZ(10px)' }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="edgeBlue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#818cf8" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="edgeViolet" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.35" />
            </linearGradient>
          </defs>

          {/* Subtle orbital rings */}
          <circle
            cx="280"
            cy="245"
            r="142"
            fill="none"
            stroke="rgba(99,102,241,0.18)"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <circle
            cx="280"
            cy="245"
            r="195"
            fill="none"
            stroke="rgba(56,189,248,0.1)"
            strokeWidth="1"
          />

          {/* Animated signal edges from core to agent nodes */}
          <path
            d="M280 245 Q200 170 116 122"
            fill="none"
            stroke="url(#edgeBlue)"
            strokeWidth="1.6"
            strokeDasharray="6 6"
            className="animate-dash-flow"
          />
          <path
            d="M280 245 Q365 160 442 128"
            fill="none"
            stroke="url(#edgeViolet)"
            strokeWidth="1.6"
            strokeDasharray="6 6"
            className="animate-dash-flow"
          />
          <path
            d="M280 245 Q280 340 280 398"
            fill="none"
            stroke="url(#edgeBlue)"
            strokeWidth="1.6"
            strokeDasharray="6 6"
            className="animate-dash-flow"
          />
        </svg>

        {/* Central AI Verification Engine Core */}
        <div
          style={{ transform: 'translate(-50%, -50%) translateZ(48px)' }}
          className="absolute left-1/2 top-[49%] flex flex-col items-center"
        >
          <div className="relative flex h-28 w-28 items-center justify-center rounded-3xl border border-indigo-400/45 bg-gradient-to-br from-blue-600/30 via-indigo-600/25 to-violet-600/35 shadow-[0_0_60px_-8px_rgba(99,102,241,0.65),inset_0_1px_0_rgba(255,255,255,0.28)] backdrop-blur-2xl sm:h-32 sm:w-32">
            <div className="absolute inset-2 rounded-2xl border border-blue-300/20 bg-obsidian-950/60" />
            <div className="relative z-10 flex flex-col items-center gap-1.5">
              <Cpu className="h-9 w-9 text-blue-300 drop-shadow-[0_0_12px_rgba(96,165,250,0.75)]" />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-indigo-200">
                Core Engine
              </span>
            </div>
          </div>
          <div className="mt-2.5 rounded-full border border-blue-400/25 bg-obsidian-950/85 px-3 py-1 font-mono text-[10px] text-blue-200 shadow-lg">
            Verification Bus
          </div>
        </div>

        {/* Agent Node 1: Researcher */}
        <motion.div
          animate={{ y: [0, -7, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transform: 'translateZ(34px)' }}
          className="glass-surface absolute left-[4%] top-[14%] w-40 rounded-2xl p-3 sm:w-44"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-400/30 bg-blue-500/15 text-blue-300">
              <Search className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">Researcher</p>
              <p className="truncate font-mono text-[10px] text-blue-300/90">Agent Contract</p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-[10px] text-slate-400">
            <FileText className="h-3 w-3 text-slate-500" />
            <span>Evidence retrieval</span>
          </div>
        </motion.div>

        {/* Agent Node 2: Adversarial Challenger */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
          style={{ transform: 'translateZ(38px)' }}
          className="glass-surface absolute right-[3%] top-[15%] w-44 rounded-2xl p-3 sm:w-48"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-violet-400/30 bg-violet-500/15 text-violet-300">
              <Scale className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">Challenger</p>
              <p className="truncate font-mono text-[10px] text-violet-300/90">Adversarial Role</p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-[10px] text-slate-400">
            <GitBranch className="h-3 w-3 text-slate-500" />
            <span>Counter-arguments</span>
          </div>
        </motion.div>

        {/* Agent Node 3: Evidence Verification */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 6.8, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
          style={{ transform: 'translate(-50%, 0) translateZ(42px)' }}
          className="glass-surface absolute bottom-[9%] left-1/2 w-52 rounded-2xl p-3 sm:w-56"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-white">Evidence Verifier</p>
                <p className="font-mono text-[10px] text-emerald-300/90">SHA-256 & Provenance</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Floating Glass Evidence Card (Left bottom) */}
        {!compact && (
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
            style={{ transform: 'translateZ(60px)' }}
            className="glass-surface absolute bottom-[25%] left-[1%] hidden w-44 rounded-xl border-blue-400/20 p-2.5 sm:block"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9px] uppercase tracking-wider text-blue-300">
                Copy Check
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
            </div>
            <p className="mt-1.5 text-[11px] font-medium text-slate-200">Canonical URL Hash</p>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-blue-500 to-indigo-400" />
            </div>
          </motion.div>
        )}

        {/* Floating Glass Traceability Card (Right bottom) */}
        {!compact && (
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 6.4, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }}
            style={{ transform: 'translateZ(64px)' }}
            className="glass-surface absolute bottom-[26%] right-[1%] hidden w-44 rounded-xl border-emerald-400/20 p-2.5 sm:block"
          >
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-[11px] font-semibold text-white">Chain Check DAG</span>
            </div>
            <p className="mt-1 text-[10px] leading-snug text-slate-400">
              Cycle-free claim dependency graph
            </p>
          </motion.div>
        )}
      </div>
    </div>
  )
}
