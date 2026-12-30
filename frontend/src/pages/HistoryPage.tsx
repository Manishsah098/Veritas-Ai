import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import {
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  StatusBadge,
} from '@/components/ui/Primitives'
import { veritasApi } from '@/services/veritasApi'

export function HistoryPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const queriesRes = useQuery({
    queryKey: ['history', 'queries', search, statusFilter],
    queryFn: () =>
      veritasApi.listQueries({
        page: 1,
        page_size: 50,
        search: search || undefined,
        status: statusFilter || undefined,
      }),
  })
  const auditRes = useQuery({
    queryKey: ['history', 'audit'],
    queryFn: () => veritasApi.listAuditLogs(1, 20),
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Investigation History</h1>
        <p className="mt-1 text-sm text-slate-500">
          Search past verification queries and inspect immutable audit logs.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search queries..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          <option value="">All statuses</option>
          <option value="submitted">Submitted</option>
          <option value="awaiting_agents">Awaiting Agent Connection</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="under_review">Under Review</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {queriesRes.isLoading ? (
        <LoadingState label="Loading history..." />
      ) : queriesRes.isError ? (
        <ErrorState message="Failed to load query history." />
      ) : (queriesRes.data?.items || []).length === 0 ? (
        <EmptyState
          title="No matching investigations"
          description="Try clearing your filters or submit a new verification query."
        />
      ) : (
        <Card>
          <div className="divide-y divide-slate-200">
            {queriesRes.data?.items.map((q) => (
              <div
                key={q.id}
                className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <Link
                    to={`/investigations/${q.id}`}
                    className="block truncate text-sm font-medium text-slate-800 hover:text-blue-600"
                  >
                    {q.query_text}
                  </Link>
                  <p className="mt-0.5 text-xs text-slate-500">
                    <span className="font-mono">{q.id.slice(0, 8)}</span> · {q.verification_category} ·{' '}
                    {new Date(q.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={q.status} />
                  <Link
                    to={`/verdicts/${q.id}`}
                    className="text-xs font-medium text-blue-600 hover:underline"
                  >
                    Verdict
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <h2 className="mb-3 text-base font-semibold text-slate-900">
          Security & Verification Audit Log
        </h2>
        <div className="space-y-2 text-xs">
          {(auditRes.data?.items || []).map((log) => (
            <div
              key={log.id}
              className="flex items-center justify-between border-b border-slate-200 pb-2"
            >
              <div>
                <span className="font-mono text-blue-700">{log.action}</span>
                <span className="ml-2 text-slate-500">({log.resource_type})</span>
              </div>
              <span className="text-slate-500">{new Date(log.created_at).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
