import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { CopyCheck, ExternalLink } from 'lucide-react'
import {
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  StatusBadge,
} from '@/components/ui/Primitives'
import { veritasApi } from '@/services/veritasApi'

export function EvidenceExplorerPage() {
  const [statusFilter, setStatusFilter] = useState<string>('')

  const evidenceRes = useQuery({
    queryKey: ['evidence', 'list', statusFilter],
    queryFn: () => veritasApi.listEvidence(1, 50, statusFilter || undefined),
  })
  const duplicatesRes = useQuery({
    queryKey: ['evidence', 'duplicates'],
    queryFn: veritasApi.listDuplicateGroups,
  })

  if (evidenceRes.isLoading) return <LoadingState label="Loading evidence records..." />
  if (evidenceRes.isError) return <ErrorState message="Failed to load evidence explorer." />

  const items = evidenceRes.data?.items || []
  const dupGroups = duplicatesRes.data || []

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Evidence Explorer</h1>
          <p className="mt-1 text-sm text-slate-400">
            Inspect extracted passages, source provenance, and Copy Check duplicate groups.
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="veritas-input sm:w-56"
        >
          <option value="">All verification statuses</option>
          <option value="unverified">Unverified</option>
          <option value="verified">Verified</option>
          <option value="disputed">Disputed</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Copy Check Duplicate Groups */}
      <Card>
        <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-white">
          <CopyCheck className="h-4 w-4 text-blue-400" />
          Copy Check — Duplicate Source Groups ({dupGroups.length})
        </h2>
        {dupGroups.length === 0 ? (
          <p className="text-xs text-slate-400">
            No duplicate content hash groups detected across ingested sources yet.
          </p>
        ) : (
          <div className="space-y-3">
            {dupGroups.map((group) => (
              <div
                key={group.duplicate_group_id}
                className="rounded-xl border border-amber-400/30 bg-amber-950/25 p-3.5"
              >
                <p className="font-mono text-xs font-medium text-amber-300">
                  SHA-256: {group.content_hash}
                </p>
                <ul className="mt-2 space-y-1 text-xs text-slate-300">
                  {group.sources.map((src) => (
                    <li key={src.id} className="truncate">
                      • {src.canonical_url}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Evidence List */}
      {items.length === 0 ? (
        <EmptyState
          title="No evidence records found"
          description="Evidence passages submitted through the verification pipeline will appear here with source URLs and SHA-256 hashes."
        />
      ) : (
        <div className="grid gap-4">
          {items.map((ev) => (
            <Card key={ev.id} className="hover:border-blue-400/30">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StatusBadge status={ev.verification_status} />
                  <span className="rounded-md border border-slate-700/80 bg-obsidian-950/70 px-2 py-0.5 font-mono text-[11px] text-slate-300">
                    {ev.evidence_type}
                  </span>
                </div>
                {ev.source && (
                  <a
                    href={ev.source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
                  >
                    {ev.source.title || ev.source.canonical_url}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                {ev.extracted_passage}
              </p>
              <div className="mt-3 flex flex-wrap gap-4 font-mono text-[11px] text-slate-500">
                <span>Passage Hash: {ev.passage_hash.slice(0, 16)}...</span>
                <span>Retrieved: {new Date(ev.retrieval_timestamp).toLocaleString()}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </motion.div>
  )
}
