import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Activity, CheckCircle2, Clock, FolderKanban, PlusCircle } from 'lucide-react'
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
    queryFn: () => veritasApi.listAuditLogs(1, 5),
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
  const pendingCount = queries.filter(
    (q) => q.status === 'pending' || q.status === 'awaiting_agents' || q.status === 'processing'
  ).length
  const projectsCount = projectsRes.data?.total || 0

  const statusBreakdown = ['completed', 'awaiting_agents', 'processing', 'pending', 'failed'].map(
    (s) => ({
      status: s,
      count: queries.filter((q) => q.status === s).length,
    })
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Verification Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Overview of active investigations, projects, and system readiness.
          </p>
        </div>
        <Link to="/verify">
          <Button>
            <PlusCircle className="h-4 w-4" /> New Verification
          </Button>
        </Link>
      </div>

      {agentStatusRes.data && !agentStatusRes.data.configured && (
        <AgentDisconnectedBanner missingRoles={agentStatusRes.data.missing_roles} />
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Queries</span>
            <Activity className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{totalQueries}</p>
        </Card>
        <Card>
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Completed Verifications</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{completedCount}</p>
        </Card>
        <Card>
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Pending / Awaiting Agents</span>
            <Clock className="h-4 w-4 text-violet-600" />
          </div>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{pendingCount}</p>
        </Card>
        <Card>
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Projects</span>
            <FolderKanban className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{projectsCount}</p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Investigations */}
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent Investigations</h2>
            <Link to="/history" className="text-xs font-medium text-blue-600 hover:underline">
              View all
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
            <div className="divide-y divide-slate-200">
              {queries.slice(0, 6).map((q) => (
                <Link
                  key={q.id}
                  to={`/investigations/${q.id}`}
                  className="flex items-center justify-between gap-4 rounded-lg px-2 py-3 transition-colors hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">{q.query_text}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {new Date(q.created_at).toLocaleString()}
                    </p>
                  </div>
                  <StatusBadge status={q.status} />
                </Link>
              ))}
            </div>
          )}
        </Card>

        {/* Status Distribution & Recent Activity */}
        <div className="space-y-6">
          <Card>
            <h2 className="mb-4 text-base font-semibold text-slate-900">Status Distribution</h2>
            <div className="space-y-3">
              {statusBreakdown.map((row) => {
                const pct = totalQueries > 0 ? Math.round((row.count / totalQueries) * 100) : 0
                return (
                  <div key={row.status}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="capitalize text-slate-600">
                        {row.status.replace(/_/g, ' ')}
                      </span>
                      <span className="font-mono text-slate-500">{row.count}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          <Card>
            <h2 className="mb-3 text-base font-semibold text-slate-900">Recent Audit Activity</h2>
            <div className="space-y-2.5 text-xs">
              {(auditRes.data?.items || []).length === 0 ? (
                <p className="text-slate-500">No audit events recorded yet.</p>
              ) : (
                auditRes.data?.items.map((log) => (
                  <div key={log.id} className="flex items-center justify-between text-slate-700">
                    <span className="font-mono text-blue-700">{log.action}</span>
                    <span className="text-slate-500">
                      {new Date(log.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
