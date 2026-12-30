import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ExternalLink, GitBranch, MessageSquare, Scale } from 'lucide-react'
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

export function InvestigationWorkspacePage() {
  const { id } = useParams<{ id: string }>()
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null)

  const resultsRes = useQuery({
    queryKey: ['query', id, 'results'],
    queryFn: () => veritasApi.getQueryResults(id!),
    enabled: Boolean(id),
  })
  const statusRes = useQuery({
    queryKey: ['query', id, 'status'],
    queryFn: () => veritasApi.getQueryStatus(id!),
    enabled: Boolean(id),
  })
  const graphRes = useQuery({
    queryKey: ['query', id, 'graph'],
    queryFn: () => veritasApi.getClaimGraph(id!),
    enabled: Boolean(id),
  })
  const debatesRes = useQuery({
    queryKey: ['query', id, 'debates'],
    queryFn: () => veritasApi.getQueryDebates(id!),
    enabled: Boolean(id),
  })

  const activeClaimId = selectedClaimId || resultsRes.data?.claims[0]?.id || null
  const claimEvidenceRes = useQuery({
    queryKey: ['claim', activeClaimId, 'evidence'],
    queryFn: () => veritasApi.getClaimEvidence(activeClaimId!),
    enabled: Boolean(activeClaimId),
  })

  if (resultsRes.isLoading) return <LoadingState label="Loading investigation workspace..." />
  if (resultsRes.isError || !resultsRes.data) {
    return <ErrorState message="Unable to load investigation workspace." />
  }

  const { query, claims, verdict, agent_integration_connected } = resultsRes.data
  const debates = debatesRes.data || []
  const dependencies = graphRes.data?.dependencies || []

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              Investigation Workspace
            </h1>
            <StatusBadge status={query.status} />
            <span className="rounded-full border border-slate-700/80 bg-obsidian-900/75 px-2.5 py-0.5 text-xs font-medium text-slate-300">
              {query.verification_category}
            </span>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-200">{query.query_text}</p>
          <div className="mt-2.5 flex flex-wrap gap-3 text-xs text-slate-400">
            <span className="font-mono text-slate-500">ID: {query.id}</span>
            {query.verification_config?.priority && (
              <span>Priority: {query.verification_config.priority}</span>
            )}
            {query.verification_config?.research_depth && (
              <span>Depth: {query.verification_config.research_depth}</span>
            )}
            {query.verification_config?.preferred_evidence_type && (
              <span>Evidence: {query.verification_config.preferred_evidence_type}</span>
            )}
          </div>
          {query.supplied_sources?.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {query.supplied_sources.map((src) => (
                <a
                  key={src.canonical_url}
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-slate-700/70 bg-obsidian-900/70 px-2 py-0.5 font-mono text-[11px] text-blue-300 hover:border-blue-400/50"
                >
                  {src.domain || src.canonical_url} (pending retrieval)
                </a>
              ))}
            </div>
          )}
          {statusRes.data && (
            <p className="mt-2 text-xs text-slate-500">{statusRes.data.message}</p>
          )}
        </div>
        {verdict && (
          <Link to={`/verdicts/${query.id}`}>
            <Button variant="secondary">
              <Scale className="h-4 w-4" /> View Verdict
            </Button>
          </Link>
        )}
      </div>

      {!agent_integration_connected && <AgentDisconnectedBanner />}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Claim Decomposition + Chain Check */}
        <Card className="lg:col-span-1">
          <h2 className="mb-3 text-sm font-semibold text-white">
            Claim Decomposition ({claims.length})
          </h2>
          {claims.length === 0 ? (
            <EmptyState
              title="No claims decomposed yet"
              description="Claims will appear here once an external Researcher agent decomposes the query."
            />
          ) : (
            <div className="space-y-2.5">
              {claims.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedClaimId(c.id)}
                  className={`w-full rounded-xl border p-3.5 text-left transition-all ${
                    activeClaimId === c.id
                      ? 'border-blue-400/50 bg-blue-600/15 shadow-glow-blue'
                      : 'border-slate-800 bg-obsidian-950/60 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge status={c.status} />
                    {c.re_evaluation_required && (
                      <span className="text-[10px] font-medium text-amber-300">
                        Re-eval required
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-200">{c.claim_text}</p>
                  <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-500">
                    <span>Contradictions: {c.contradiction_count}</span>
                    {c.uncertainty_score !== null && (
                      <span>Uncertainty: {(c.uncertainty_score * 100).toFixed(0)}%</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}

          {dependencies.length > 0 && (
            <div className="mt-5 border-t border-slate-800 pt-4">
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                <GitBranch className="h-3.5 w-3.5 text-blue-400" />
                Chain Check Dependencies ({dependencies.length})
              </h3>
              <div className="space-y-1.5 text-[11px] text-slate-400">
                {dependencies.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-lg border border-slate-800 bg-obsidian-950/70 px-2.5 py-1.5 font-mono"
                  >
                    {d.parent_claim_id.slice(0, 8)} → {d.child_claim_id.slice(0, 8)} (
                    {d.dependency_type})
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Evidence Panel + Debate Timeline */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <h2 className="mb-3 text-sm font-semibold text-white">
              Proof-Carrying Evidence Panel
            </h2>
            {!activeClaimId ? (
              <p className="text-xs text-slate-400">
                Select a claim to inspect linked evidence and source provenance.
              </p>
            ) : claimEvidenceRes.isLoading ? (
              <LoadingState label="Loading claim evidence..." />
            ) : (claimEvidenceRes.data || []).length === 0 ? (
              <EmptyState
                title="No evidence attached to this claim"
                description="Evidence passages submitted by external agents will be displayed here with source URLs and verification status."
              />
            ) : (
              <div className="space-y-3">
                {claimEvidenceRes.data?.map((link) => (
                  <div
                    key={link.id}
                    className="rounded-xl border border-slate-800 bg-obsidian-950/60 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={link.stance} />
                        {link.evidence && (
                          <StatusBadge status={link.evidence.verification_status} />
                        )}
                      </div>
                      {link.evidence?.source && (
                        <a
                          href={link.evidence.source.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
                        >
                          {link.evidence.source.title || link.evidence.source.domain || 'Source'}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-200">
                      {link.evidence?.extracted_passage}
                    </p>
                    {link.citation_reference && (
                      <p className="mt-2 font-mono text-[11px] text-slate-500">
                        Citation: {link.citation_reference}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
              <MessageSquare className="h-4 w-4 text-violet-400" />
              Adaptive Debate Timeline
            </h2>
            {debates.length === 0 || debates.every((d) => d.messages.length === 0) ? (
              <EmptyState
                title="No debate rounds recorded"
                description="When connected, the Researcher, Adversarial Challenger, and Evidence Verification agents will publish structured round-by-round messages here."
              />
            ) : (
              <div className="space-y-4">
                {debates.map((debate) =>
                  debate.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-xl border border-slate-800 bg-obsidian-950/60 p-4"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-semibold text-violet-300">
                          Round {msg.round_number} · {msg.agent_role}
                        </span>
                        <span className="text-slate-500">
                          {new Date(msg.created_at).toLocaleString()}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-200">
                        {msg.message_content}
                      </p>
                      {(msg.position_before || msg.position_after) && (
                        <p className="mt-2 font-mono text-[11px] text-slate-400">
                          Position: {msg.position_before || '—'} → {msg.position_after || '—'}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </Card>
        </div>
      </div>
    </motion.div>
  )
}
