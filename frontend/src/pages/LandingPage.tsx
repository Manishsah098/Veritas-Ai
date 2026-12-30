import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  CopyCheck,
  Cpu,
  FileCheck2,
  FileSearch,
  GitBranch,
  Layers,
  Lock,
  Menu,
  Scale,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react'
import { HeroVerification3D } from '@/components/3d/HeroVerification3D'
import { Button, TiltCard3D } from '@/components/ui/Primitives'
import { VeritasLogo } from '@/components/ui/VeritasLogo'

const navLinks = [
  { href: '#home', label: 'Home' },
  { href: '#platform', label: 'Platform' },
  { href: '#features', label: 'Features' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#about', label: 'About' },
]

const features = [
  {
    title: 'Evidence-Based Claim Decomposition',
    icon: FileSearch,
    accent: 'from-blue-50 to-cyan-50 border-blue-200 text-blue-600',
    description:
      'Break complex multi-part statements into atomic, independently verifiable claims with status tracking and dependency links.',
  },
  {
    title: 'Multi-Agent Adversarial Debate',
    icon: Scale,
    accent: 'from-violet-50 to-indigo-50 border-violet-200 text-violet-600',
    description:
      'Structured contracts connect Researcher, Adversarial Challenger, and Evidence Verification agents for transparent round-by-round debate.',
  },
  {
    title: 'Duplicate Source Detection',
    icon: CopyCheck,
    accent: 'from-cyan-50 to-blue-50 border-cyan-200 text-cyan-600',
    description:
      'Copy Check combines SHA-256 content hashing and canonical URL normalization to expose echoed sources and reporting clusters.',
  },
  {
    title: 'Explainable Consensus Verdicts',
    icon: FileCheck2,
    accent: 'from-emerald-50 to-teal-50 border-emerald-200 text-emerald-600',
    description:
      'Every verdict synthesizes claim-level outcomes, supporting and contradicting passages, unresolved claims, and immutable reasoning trails.',
  },
  {
    title: 'Source Traceability',
    icon: GitBranch,
    accent: 'from-indigo-50 to-blue-50 border-indigo-200 text-indigo-600',
    description:
      'Chain Check maintains a cycle-free claim dependency graph and automatically flags downstream claims when foundational premises shift.',
  },
  {
    title: 'Intelligent Verification Engine',
    icon: Cpu,
    accent: 'from-purple-50 to-violet-50 border-purple-200 text-purple-600',
    description:
      'PostgreSQL + pgvector storage, Redis/Celery readiness, and strict RBAC APIs power scalable, provider-agnostic verification workflows.',
  },
]

const workflowSteps = [
  {
    num: '01',
    title: 'Submit a Claim',
    subtitle: 'Scoped & Validated Input',
    description:
      'Submit single or multi-part claims with category, research depth, priority, background context, and optional reference URLs protected by idempotency keys.',
  },
  {
    num: '02',
    title: 'Decompose the Claim',
    subtitle: 'Atomic Claim Graph',
    description:
      'Complex statements are structured into individual claims linked in a directed acyclic dependency graph with cycle prevention.',
  },
  {
    num: '03',
    title: 'Multi-Agent Verification',
    subtitle: 'Adversarial Contracts',
    description:
      'Connected Researcher, Adversarial Challenger, and Evidence Verification agents execute independently via standardized REST/Python contracts.',
  },
  {
    num: '04',
    title: 'Evidence Analysis',
    subtitle: 'Copy Check & Provenance',
    description:
      'Every attached passage stores source URL, canonical hash, stance, verification status, and duplicate-group attribution.',
  },
  {
    num: '05',
    title: 'Consensus Generation',
    subtitle: 'Adaptive Debate Rounds',
    description:
      'Uncertainty scores, evidence sufficiency metrics, contradiction counts, and position revisions are logged across each round.',
  },
  {
    num: '06',
    title: 'Final Verification Report',
    subtitle: 'Explainable & Auditable',
    description:
      'Inspect overall and claim-level verdicts alongside supporting evidence, contradicting evidence, unresolved items, and full audit history.',
  },
]

export function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeStep, setActiveStep] = useState(0)

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#f6f8fc] text-slate-900">
      {/* Subtle global background atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-veritas-grid opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-40 left-1/2 h-[540px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-b from-blue-200/45 via-indigo-200/25 to-transparent blur-[110px]"
      />

      {/* Floating Glass Navbar */}
      <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4">
        <div className="glass-nav mx-auto flex h-16 max-w-6xl items-center justify-between rounded-2xl px-4 sm:px-6">
          <Link to="/" aria-label="VERITAS AI Home">
            <VeritasLogo />
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <Link to="/login">
              <Button variant="ghost" className="px-4 py-2">
                Sign In
              </Button>
            </Link>
            <Link to="/register">
              <Button className="px-4 py-2">Get Started</Button>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-nav mx-auto mt-2 max-w-6xl rounded-2xl p-4 md:hidden"
          >
            <nav className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-4 flex flex-col gap-2 border-t border-slate-200 pt-4">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="secondary" className="w-full">
                  Sign In
                </Button>
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full">Get Started</Button>
              </Link>
            </div>
          </motion.div>
        )}
      </header>

      <main className="relative z-10">
        {/* Hero Section (Split Screen) */}
        <section
          id="home"
          className="mx-auto flex min-h-screen max-w-6xl items-center px-6 pb-20 pt-32 lg:pb-24 lg:pt-28"
        >
          <div className="grid w-full items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="lg:col-span-6"
            >
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-medium text-blue-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                Evidence-Driven Multi-Agent Verification Infrastructure
              </div>

              <h1 className="text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl xl:text-[56px]">
                Agreement is not proof.{' '}
                <span className="text-gradient-brand block">
                  Every claim must be traceable.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                VERITAS AI is an enterprise verification platform built for evidence-backed claim
                decomposition, adversarial multi-agent debate, duplicate-source detection, and
                explainable consensus verdicts.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <Link to="/register">
                  <Button className="px-6 py-3 text-[15px]">
                    Launch Workspace <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <a href="#platform">
                  <Button variant="secondary" className="px-6 py-3 text-[15px]">
                    Explore Platform
                  </Button>
                </a>
              </div>

              {/* Compact architecture trust strip */}
              <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-200 pt-6 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Argon2id + JWT Rotation
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-blue-600" />
                  PostgreSQL + pgvector
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-violet-600" />
                  Immutable Audit Logs
                </span>
              </div>
            </motion.div>

            {/* Right 3D Verification Engine Visualization */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: 'easeOut', delay: 0.1 }}
              className="lg:col-span-6"
            >
              <HeroVerification3D />
            </motion.div>
          </div>
        </section>

        {/* Platform Overview */}
        <section id="platform" className="border-t border-slate-200 py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-blue-600">
                  Platform Architecture
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
                  Built for rigorous, auditable truth discovery.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-500">
                  Core infrastructure is strictly decoupled from autonomous AI reasoning. External
                  Researcher, Adversarial Challenger, and Evidence Verification agents connect
                  through typed, versioned contracts — ensuring transparency, reproducibility, and
                  zero black-box verdicts.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                {[
                  {
                    label: 'Integration Boundary',
                    value: '3 Agent Contracts',
                    desc: 'Researcher, Challenger & Evidence Verifier interfaces',
                  },
                  {
                    label: 'Verification Engines',
                    value: '4 Core Mechanisms',
                    desc: 'Proof-Carrying, Copy Check, Chain Check & Adaptive Debate',
                  },
                  {
                    label: 'Data Integrity',
                    value: 'SHA-256 Provenance',
                    desc: 'Canonical URLs, content hashes & cycle-free DAGs',
                  },
                  {
                    label: 'API Surface',
                    value: 'REST /api/v1',
                    desc: 'FastAPI, Pydantic v2, OpenAPI docs & strict RBAC',
                  },
                ].map((stat) => (
                  <div key={stat.label} className="glass-surface rounded-2xl p-5">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                      {stat.label}
                    </p>
                    <p className="mt-2 text-xl font-semibold text-slate-900">{stat.value}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{stat.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid (3D Tilt Cards) */}
        <section id="features" className="border-t border-slate-200 py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-indigo-600">
                Capabilities
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                Enterprise verification infrastructure, engineered with depth.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-500 sm:text-base">
                Six integrated subsystems designed to make every claim accountable, every source
                verifiable, and every verdict explainable.
              </p>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feat, idx) => {
                const Icon = feat.icon
                return (
                  <motion.div
                    key={feat.title}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: idx * 0.05 }}
                  >
                    <TiltCard3D className="h-full">
                      <div
                        className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border bg-gradient-to-br shadow-inner ${feat.accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-5 text-base font-semibold text-slate-900">{feat.title}</h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-500">
                        {feat.description}
                      </p>
                    </TiltCard3D>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </section>

        {/* How It Works (Interactive 6-Step Pipeline) */}
        <section id="how-it-works" className="border-t border-slate-200 py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-violet-600">
                How It Works
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                Six-stage verification pipeline
              </h2>
              <p className="mt-3 text-sm text-slate-500 sm:text-base">
                Select any stage below to inspect how VERITAS AI tracks claims from submission to
                explainable verdict.
              </p>
            </div>

            {/* Numbered connected nodes */}
            <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
              {workflowSteps.map((step, i) => {
                const isActive = activeStep === i
                return (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => setActiveStep(i)}
                    className={`relative rounded-2xl border p-4 text-left transition-all duration-200 ${
                      isActive
                        ? 'border-blue-400 bg-gradient-to-br from-blue-50 via-indigo-50 to-violet-50 shadow-[0_0_0_3px_rgba(59,130,246,0.12)]'
                        : 'border-slate-200 bg-white/90 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`font-mono text-xs font-semibold ${
                        isActive ? 'text-blue-600' : 'text-slate-500'
                      }`}
                    >
                      {step.num}
                    </span>
                    <p
                      className={`mt-2 text-sm font-semibold leading-snug ${
                        isActive ? 'text-slate-900' : 'text-slate-700'
                      }`}
                    >
                      {step.title}
                    </p>
                    <div
                      className={`mt-3 h-1 rounded-full transition-all duration-300 ${
                        isActive
                          ? 'w-full bg-gradient-to-r from-blue-400 to-violet-400'
                          : 'w-6 bg-slate-300'
                      }`}
                    />
                  </button>
                )
              })}
            </div>

            {/* Active Step Detail Card */}
            <motion.div
              key={activeStep}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="glass-surface mt-6 flex flex-col justify-between gap-6 rounded-2xl border-blue-200 p-6 sm:flex-row sm:items-center sm:p-8"
            >
              <div className="max-w-2xl">
                <span className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-600">
                  Stage {workflowSteps[activeStep].num} · {workflowSteps[activeStep].subtitle}
                </span>
                <h3 className="mt-2 text-2xl font-semibold text-slate-900">
                  {workflowSteps[activeStep].title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-700">
                  {workflowSteps[activeStep].description}
                </p>
              </div>
              <Link to="/register" className="shrink-0">
                <Button>
                  Try Workspace <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* About / Security & CTA */}
        <section id="about" className="border-t border-slate-200 py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="glass-surface relative overflow-hidden rounded-3xl border-indigo-200 p-8 sm:p-12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-300/25 blur-[90px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-blue-300/25 blur-[90px]"
              />

              <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-blue-600">
                    About VERITAS AI
                  </p>
                  <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
                    Every claim traceable. Every source accountable.
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                    Designed as a modular, provider-agnostic verification platform with full audit
                    trails, strict ownership enforcement, and clean contracts for independently
                    developed AI agents.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link to="/register">
                    <Button className="px-6 py-3">
                      Create Account <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link to="/login">
                    <Button variant="secondary" className="px-6 py-3">
                      Sign In
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-200 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
          <VeritasLogo />
          <p className="text-xs text-slate-500">
            VERITAS AI — Evidence-Driven Multi-Agent Verification Infrastructure
          </p>
        </div>
      </footer>
    </div>
  )
}
