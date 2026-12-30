import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FolderKanban,
  PlusCircle,
} from 'lucide-react'
import {
  AgentDisconnectedBanner,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  StatusBadge,
} from '@/components/ui/Primitives'
import { veritasApi } from '@/services/veritasApi'

export function DashboardPage() {
  const queriesRes = useQuery({
    queryKey: ['queries', 'dashboard'],
    queryFn: () => veritasApi.listQueries({ page: 1, page_size: 50 }),
  })
  const projectsRes = useQuery({
    queryKey: ['projects', 'dashboard'],
    queryFn: () => veritasApi.listProjects(1, 20),
  })
  const agentStatusRes = useQuery({
    queryKey: ['agents', 'status'],
    queryFn: veritasApi.getAgentsStatus,
  })
  const auditRes = useQuery({
    queryKey: ['audit', 'recent'],
    queryFn: () => veritasApi.listAuditLogs(1, 6),
  })

  if (queriesRes.isLoading || projectsRes.isLoading) {
    return <LoadingState label="Loading intelligence dashboard..." />
  }
  if (queriesRes.isError) {
    return <ErrorState message="Failed to load dashboard data from backend API." />
  }

  const queries = queriesRes.data?.items || []
  const totalQueries = queriesRes.data?.total || 0
  const completedCount = queries.filter((q) => q.status === 'completed').length
  const failedCount = queries.filter((q) => q.status === 'failed').length
  const pendingCount = queries.filter(
    (q) =>
      q.status === 'pending' ||
      q.status === 'awaiting_agents' ||
      q.status === 'processing' ||
      q.status === 'submitted' ||
      q.status === 'under_review'
  ).length
  const projectsCount = projectsRes.data?.total || 0

  const statusBreakdown = [
    { status: 'completed', label: 'Verified / Completed', bar: 'from-emerald-500 to-teal-400' },
    { status: 'awaiting_agents', label: 'Awaiting Agents', bar: 'from-violet-500 to-indigo-400' },
    { status: 'submitted', label: 'Submitted', bar: 'from-blue-500 to-cyan-400' },
    { status: 'processing', label: 'Processing', bar: 'from-sky-500 to-blue-400' },
    { status: 'under_review', label: 'Under Review', bar: 'from-amber-500 to-orange-400' },
    { status: 'failed', label: 'Failed', bar: 'from-rose-500 to-pink-400' },
  ].map((s) => ({
    ...s,
    count: queries.filter((q) => q.status === s.status).length,
  }))

  const kpis = [
    {
      label: 'Total Queries',
      value: totalQueries,
      icon: Activity,
      tone: 'text-blue-300 bg-blue-500/15 border-blue-400/25',
    },
    {
      label: 'Completed Verifications',
      value: completedCount,
      icon: CheckCircle2,
      tone: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/25',
    },
    {
      label: 'Pending / Active',
      value: pendingCount,
      icon: Clock,
      tone: 'text-violet-300 bg-violet-500/15 border-violet-400/25',
    },
    {
      label: failedCount > 0 ? 'Failed / Disputed' : 'Projects',
      value: failedCount > 0 ? failedCount : projectsCount,
      icon: FolderKanban,
      tone: 'text-indigo-300 bg-indigo-500/15 border-indigo-400/25',
    },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Verification Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Real-time overview of investigations, projects, and agent bus readiness.
          </p>
        </div>
        <Link to="/verify">
          <Button>
            <PlusCircle className="h-4 w-4" /> New Verification
          </Button>
        </Link>
      </div>

      {agentStatusRes.data && !agentStatusRes.data.configured && (
        <AgentDisconnectedBanner
          missingRoles={agentStatusRes.data.missing_roles}
          agents={agentStatusRes.data.agents}
        />
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <Card key={kpi.label} className="group hover:border-blue-400/30">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">{kpi.label}</span>
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border ${kpi.tone}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-white">{kpi.value}</p>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Investigations */}
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">Recent Investigations</h2>
            <Link
              to="/history"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {queries.length === 0 ? (
            <EmptyState
              title="No investigations yet"
              description="Submit your first verification query to begin tracking claims, evidence, and audit logs."
              action={
                <Link to="/verify">
                  <Button>Submit Query</Button>
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-slate-800/80">
              {queries.slice(0, 6).map((q) => (
                <Link
                  key={q.id}
                  to={`/investigations/${q.id}`}
                  className="flex items-center justify-between gap-4 rounded-xl px-2.5 py-3.5 transition-colors hover:bg-white/[0.04]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-100">{q.query_text}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      <span className="font-mono text-slate-400">{q.id.slice(0, 8)}</span> ·{' '}
                      {q.verification_category} · {new Date(q.created_at).toLocaleString()}
                    </p>
                  </div>
                  <StatusBadge status={q.status} />
                </Link>
              ))}
            </div>
          )}
        </Card>

        {/* Status Distribution & Audit Activity */}
        <div className="space-y-6">
          <Card>
            <h2 className="mb-4 text-base font-semibold text-white">Status Distribution</h2>
            <div className="space-y-3.5">
              {statusBreakdown.map((row) => {
                const pct = totalQueries > 0 ? Math.round((row.count / totalQueries) * 100) : 0
                return (
                  <div key={row.status}>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="text-slate-300">{row.label}</span>
                      <span className="font-mono text-slate-400">
                        {row.count} <span className="text-slate-600">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-800/90">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${row.bar}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          <Card>
            <h2 className="mb-3 text-base font-semibold text-white">Recent Audit Activity</h2>
            <div className="space-y-2.5 text-xs">
              {(auditRes.data?.items || []).length === 0 ? (
                <p className="text-slate-500">No audit events recorded yet.</p>
              ) : (
                auditRes.data?.items.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/70 bg-obsidian-950/50 px-2.5 py-2"
                  >
                    <span className="truncate font-mono text-blue-300">{log.action}</span>
                    <span className="shrink-0 text-slate-500">
                      {new Date(log.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </motion.div>
  )
}
