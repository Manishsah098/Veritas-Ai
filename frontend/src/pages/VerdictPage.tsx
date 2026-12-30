import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ArrowLeft, Scale } from 'lucide-react'
import {
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  StatusBadge,
} from '@/components/ui/Primitives'
import { veritasApi } from '@/services/veritasApi'

export function VerdictPage() {
  const { queryId } = useParams<{ queryId: string }>()

  const resultsRes = useQuery({
    queryKey: ['query', queryId, 'results'],
    queryFn: () => veritasApi.getQueryResults(queryId!),
    enabled: Boolean(queryId),
  })
  const auditRes = useQuery({
    queryKey: ['audit', 'verdict'],
    queryFn: () => veritasApi.listAuditLogs(1, 15),
  })

  if (resultsRes.isLoading) return <LoadingState label="Loading verdict..." />
  if (resultsRes.isError || !resultsRes.data) {
    return <ErrorState message="Failed to load verdict data." />
  }

  const { query, claims, verdict } = resultsRes.data

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <Link
        to={`/investigations/${query.id}`}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Investigation Workspace
      </Link>

      {!verdict ? (
        <EmptyState
          title="Verdict not yet finalized"
          description="No verdict has been recorded for this query. Verdicts are produced after connected AI agents complete claim verification."
        />
      ) : (
        <>
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Scale className="h-5 w-5 text-blue-400" />
                <h1 className="text-xl font-semibold text-white">Final Verdict</h1>
              </div>
              <StatusBadge status={verdict.overall_verdict} />
            </div>
            <p className="mt-3 text-sm font-medium text-slate-300">{query.query_text}</p>
            <div className="mt-4 rounded-xl border border-slate-700/70 bg-obsidian-950/70 p-4 text-sm leading-relaxed text-slate-200">
              {verdict.explanation}
            </div>
          </Card>

          <Card>
            <h2 className="mb-3 text-base font-semibold text-white">
              Individual Claim Verdicts ({claims.length})
            </h2>
            {claims.length === 0 ? (
              <p className="text-xs text-slate-400">No individual claims recorded.</p>
            ) : (
              <div className="space-y-2.5">
                {claims.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-slate-800/80 bg-obsidian-950/60 p-3.5"
                  >
                    <span className="text-xs text-slate-200">{c.claim_text}</span>
                    <StatusBadge status={c.status} />
                  </div>
                ))}
              </div>
            )}
          </Card>

          {verdict.unresolved_claims.length > 0 && (
            <Card>
              <h2 className="mb-3 text-base font-semibold text-amber-300">Unresolved Claims</h2>
              <pre className="overflow-auto rounded-xl border border-slate-800 bg-obsidian-950/80 p-3.5 text-xs text-slate-300">
                {JSON.stringify(verdict.unresolved_claims, null, 2)}
              </pre>
            </Card>
          )}
        </>
      )}

      <Card>
        <h2 className="mb-3 text-base font-semibold text-white">Audit History</h2>
        <div className="space-y-2 text-xs">
          {(auditRes.data?.items || []).map((log) => (
            <div
              key={log.id}
              className="flex items-center justify-between border-b border-slate-800/70 pb-2 text-slate-300"
            >
              <span className="font-mono text-blue-300">{log.action}</span>
              <span className="text-slate-500">{new Date(log.created_at).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </Card>
    </motion.div>
  )
}
