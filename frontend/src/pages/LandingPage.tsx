import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  CopyCheck,
  FileCheck2,
  GitBranch,
  Layers,
  Scale,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { Button, Card } from '@/components/ui/Primitives'

const mechanisms = [
  {
    title: 'Proof-Carrying Answers',
    icon: FileCheck2,
    description:
      'Every claim is bound to verifiable supporting and contradicting passages with source provenance, citation references, and traceability.',
  },
  {
    title: 'Copy Check',
    icon: CopyCheck,
    description:
      'SHA-256 content hashing and canonical URL normalization detect echoed sources and duplicate reporting groups.',
  },
  {
    title: 'Chain Check',
    icon: GitBranch,
    description:
      'Directed acyclic claim dependency graphs prevent circular logic and flag downstream claims when foundational premises change.',
  },
  {
    title: 'Adaptive Debate',
    icon: Scale,
    description:
      'Structured multi-round debate logs track uncertainty, evidence sufficiency, contradiction counts, and position revisions.',
  },
]

export function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-blue-600" />
            <span className="text-lg font-semibold tracking-tight text-slate-900">
              VERITAS <span className="text-blue-600">AI</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              Sign in
            </Link>
            <Link to="/register">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-6 py-20 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-3xl"
          >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
              <Sparkles className="h-3.5 w-3.5" />
              Evidence-Driven Multi-Agent Verification Infrastructure
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Agreement is not proof.
              <span className="block bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
                Every claim must be traceable.
              </span>
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-slate-600">
              VERITAS AI is a modular verification intelligence platform designed for
              evidence-backed claim decomposition, adversarial multi-agent debate, duplicate-source
              detection, and explainable consensus verdicts.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/register">
                <Button className="px-6 py-2.5 text-base">
                  Launch Workspace <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary" className="px-6 py-2.5 text-base">
                  Sign In to Console
                </Button>
              </Link>
            </div>
          </motion.div>
        </section>

        {/* How It Works */}
        <section className="border-t border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="text-2xl font-semibold text-slate-900">How VERITAS AI Works</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Built with a strict separation between core verification infrastructure and
              independently developed AI agents (Researcher, Adversarial Challenger, Evidence
              Verification).
            </p>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {[
                {
                  step: '01',
                  title: 'Submit & Decompose',
                  body: 'Queries are scoped to projects, logged in immutable audit trails, and decomposed into atomic claims.',
                },
                {
                  step: '02',
                  title: 'Adversarial Evidence Debate',
                  body: 'Connected agents gather primary passages, challenge weak inferences, and record round-by-round revisions.',
                },
                {
                  step: '03',
                  title: 'Explainable Verdict',
                  body: 'Final verdicts synthesize claim-level statuses, supporting/contradicting provenance, and unresolved items.',
                },
              ].map((item) => (
                <Card key={item.step} className="bg-slate-50/70">
                  <span className="font-mono text-xs font-semibold text-blue-600">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-2 text-base font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{item.body}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Four Core Mechanisms */}
        <section className="border-t border-slate-200 bg-slate-50 py-16">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="text-2xl font-semibold text-slate-900">
              Four Core Verification Mechanisms
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {mechanisms.map((m) => {
                const Icon = m.icon
                return (
                  <Card key={m.title} className="flex gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">{m.title}</h3>
                      <p className="mt-1.5 text-sm text-slate-600">{m.description}</p>
                    </div>
                  </Card>
                )
              })}
            </div>
          </div>
        </section>

        {/* Architecture Overview */}
        <section className="border-t border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-wider text-violet-700">
                  <Layers className="h-4 w-4" />
                  Modular Monolith + Agent Contract Boundary
                </div>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">
                  Production-Ready Security & Traceability
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Powered by FastAPI, SQLAlchemy 2.0, PostgreSQL + pgvector, Argon2id, JWT refresh
                  rotation, and an open Agent Integration Registry.
                </p>
              </div>
              <Link to="/register">
                <Button className="px-6 py-2.5">Create Researcher Account</Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
