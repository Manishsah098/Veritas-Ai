import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FolderKanban,
  FolderPlus,
  Link2,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import {
  AgentDisconnectedBanner,
  Button,
  Card,
  EmptyState,
  ErrorState,
} from '@/components/ui/Primitives'
import { ApiError } from '@/services/apiClient'
import { veritasApi } from '@/services/veritasApi'
import type { QueryCreatePayload } from '@/types/api'

const CATEGORIES = [
  'Fact Checking',
  'Scientific Research',
  'News Verification',
  'Technology Verification',
  'Financial Claims',
  'Medical Research',
  'Academic Research',
  'Legal Information',
  'General Knowledge',
  'Other',
] as const

const PRIORITIES = ['Low', 'Normal', 'High'] as const
const DEPTHS = ['Standard', 'Detailed', 'Comprehensive'] as const
const EVIDENCE_TYPES = [
  'All Sources',
  'Academic',
  'Government',
  'Primary Sources',
  'Reputable Publications',
] as const

const EXAMPLE_QUERIES = [
  {
    label: 'Energy & Climate',
    category: 'Scientific Research',
    text: 'Claim 1: Global solar PV installations grew by over 30% in 2023 compared to 2022. Claim 2: Coal-fired power generation declined globally in the same period.',
  },
  {
    label: 'Medical Trial',
    category: 'Medical Research',
    text: 'Phase III trials for mRNA-based RSV vaccines demonstrated >80% efficacy against lower respiratory tract disease in adults aged 60 and older.',
  },
  {
    label: 'Tech & Policy',
    category: 'Technology Verification',
    text: 'The EU AI Act prohibits real-time remote biometric identification in public spaces with narrow law enforcement exceptions.',
  },
]

function normalizeUrlForDupCheck(raw: string): string {
  try {
    const u = new URL(raw.trim())
    const host = u.hostname.toLowerCase().replace(/^www\./, '')
    const path = u.pathname.replace(/\/+$/, '') || '/'
    return `${u.protocol}//${host}${path}${u.search}`
  } catch {
    return raw.trim().toLowerCase()
  }
}

export function NewVerificationPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  // Toast notification state
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message })
    setTimeout(() => setToast(null), 4500)
  }

  // 1. Project selection state
  const [projectSearch, setProjectSearch] = useState('')
  const [projectCategoryFilter, setProjectCategoryFilter] = useState('')
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
  const [continueWithoutProject, setContinueWithoutProject] = useState(false)

  // 2. Query & Configuration state
  const [queryText, setQueryText] = useState('')
  const [verificationCategory, setVerificationCategory] = useState<string>('Fact Checking')
  const [priority, setPriority] = useState<'Low' | 'Normal' | 'High'>('Normal')
  const [researchDepth, setResearchDepth] = useState<'Standard' | 'Detailed' | 'Comprehensive'>(
    'Standard'
  )
  const [preferredEvidenceType, setPreferredEvidenceType] = useState<
    'Academic' | 'Government' | 'Primary Sources' | 'Reputable Publications' | 'All Sources'
  >('All Sources')
  const [backgroundContext, setBackgroundContext] = useState('')
  const [advancedOpen, setAdvancedOpen] = useState(false)

  // 3. Source URLs state
  const [sourceInput, setSourceInput] = useState('')
  const [sourceUrls, setSourceUrls] = useState<string[]>([])
  const [sourceError, setSourceError] = useState<string | null>(null)

  // 4. Quick Create Project state
  const [newProjName, setNewProjName] = useState('')
  const [newProjDesc, setNewProjDesc] = useState('')
  const [newProjCategory, setNewProjCategory] = useState('Fact Checking')
  const [newProjTags, setNewProjTags] = useState('')

  // Submission & Idempotency
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID())
  const [submitError, setSubmitError] = useState<string | null>(null)

  // Queries
  const projectsRes = useQuery({
    queryKey: ['projects', 'workspace'],
    queryFn: () => veritasApi.listProjects(1, 100),
  })
  const agentStatusRes = useQuery({
    queryKey: ['agents', 'status'],
    queryFn: veritasApi.getAgentsStatus,
  })

  const projects = projectsRes.data?.items || []

  const filteredProjects = useMemo(() => {
    const q = projectSearch.trim().toLowerCase()
    return projects.filter((p) => {
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
      const matchesCat = !projectCategoryFilter || p.category === projectCategoryFilter
      return matchesSearch && matchesCat
    })
  }, [projects, projectSearch, projectCategoryFilter])

  const selectedProject = projects.find((p) => p.id === selectedProjectId) || null

  // Quick Create Project Mutation
  const createProjectMutation = useMutation({
    mutationFn: () =>
      veritasApi.createProject({
        name: newProjName.trim(),
        description: newProjDesc.trim() || undefined,
        category: newProjCategory || undefined,
        tags: newProjTags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      }),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      setSelectedProjectId(created.id)
      setContinueWithoutProject(false)
      setNewProjName('')
      setNewProjDesc('')
      setNewProjTags('')
      showToast('success', `Project "${created.name}" created and selected.`)
    },
    onError: (err) => {
      showToast('error', err instanceof ApiError ? err.message : 'Failed to create project.')
    },
  })

  // Submit Query Mutation
  const submitQueryMutation = useMutation({
    mutationFn: (payload: QueryCreatePayload) => veritasApi.submitQuery(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['queries'] })
      setIdempotencyKey(crypto.randomUUID())
      showToast('success', `Query ${created.id.slice(0, 8)} submitted. Redirecting...`)
      navigate(`/investigations/${created.id}`)
    },
    onError: (err) => {
      setSubmitError(err instanceof ApiError ? err.message : 'Failed to submit verification query.')
    },
  })

  // Source URL handlers
  const handleAddSource = () => {
    setSourceError(null)
    const trimmed = sourceInput.trim()
    if (!trimmed) return

    let parsed: URL
    try {
      parsed = new URL(trimmed)
    } catch {
      setSourceError('Enter a valid URL starting with http:// or https://')
      return
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      setSourceError('Only HTTP and HTTPS URLs are supported.')
      return
    }
    const norm = normalizeUrlForDupCheck(trimmed)
    if (sourceUrls.some((u) => normalizeUrlForDupCheck(u) === norm)) {
      setSourceError('This source URL has already been added to this query.')
      return
    }
    if (sourceUrls.length >= 20) {
      setSourceError('Maximum of 20 source URLs per query.')
      return
    }
    setSourceUrls((prev) => [...prev, trimmed])
    setSourceInput('')
  }

  const handleRemoveSource = (idx: number) => {
    setSourceUrls((prev) => prev.filter((_, i) => i !== idx))
  }

  // Readiness & validation
  const trimmedQueryLen = queryText.trim().length
  const isQueryValid = trimmedQueryLen >= 10 && trimmedQueryLen <= 5000
  const isProjectReady = continueWithoutProject || Boolean(selectedProjectId)

  const warnings: string[] = []
  if (!isProjectReady) warnings.push('Select a project or choose "Continue without a project".')
  if (trimmedQueryLen < 10) warnings.push('Query must be at least 10 characters.')
  if (trimmedQueryLen > 5000) warnings.push('Query cannot exceed 5000 characters.')

  const completenessScore = useMemo(() => {
    let score = 0
    if (isProjectReady) score += 25
    if (isQueryValid) score += 35
    if (verificationCategory) score += 15
    if (researchDepth && priority) score += 15
    if (sourceUrls.length > 0 || backgroundContext.trim().length > 0) score += 10
    return score
  }, [isProjectReady, isQueryValid, verificationCategory, researchDepth, priority, sourceUrls.length, backgroundContext])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError(null)
    if (warnings.length > 0) {
      setSubmitError(warnings[0])
      return
    }
    submitQueryMutation.mutate({
      project_id: continueWithoutProject ? null : selectedProjectId,
      query_text: queryText.trim(),
      verification_category: verificationCategory,
      priority,
      research_depth: researchDepth,
      preferred_evidence_type: preferredEvidenceType,
      background_context: backgroundContext.trim() || undefined,
      source_urls: sourceUrls,
      idempotency_key: idempotencyKey,
    })
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
            toast.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 text-rose-600" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* 1. Page Heading */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">New Verification Workspace</h1>
          <p className="mt-1 text-sm text-slate-500">
            Configure, validate, and submit structured verification requests with provenance tracking.
          </p>
        </div>
        <Link to="/history" className="text-xs font-medium text-blue-600 hover:underline">
          View Query History & Tracking →
        </Link>
      </div>

      {/* 2. Agent Connection Status */}
      {agentStatusRes.data && !agentStatusRes.data.configured && (
        <AgentDisconnectedBanner
          missingRoles={agentStatusRes.data.missing_roles}
          agents={agentStatusRes.data.agents}
        />
      )}

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
        {/* Left/Main Column */}
        <div className="space-y-6 lg:col-span-2">
          {submitError && <ErrorState message={submitError} />}

          {/* 3. Project Selection */}
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <FolderKanban className="h-4 w-4 text-blue-600" />
                1. Project Selection
              </h2>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
                <input
                  type="checkbox"
                  checked={continueWithoutProject}
                  onChange={(e) => {
                    setContinueWithoutProject(e.target.checked)
                    if (e.target.checked) setSelectedProjectId(null)
                  }}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                Continue without a project
              </label>
            </div>

            {!continueWithoutProject && (
              <div className="mt-4 space-y-3">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={projectSearch}
                      onChange={(e) => setProjectSearch(e.target.value)}
                      placeholder="Search projects by name or description..."
                      className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                  <select
                    value={projectCategoryFilter}
                    onChange={(e) => setProjectCategoryFilter(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="">All Categories</option>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {projectsRes.isLoading ? (
                  <div className="h-24 animate-pulse rounded-lg bg-slate-100" />
                ) : filteredProjects.length === 0 ? (
                  <EmptyState
                    title={projects.length === 0 ? 'No projects created yet' : 'No matching projects'}
                    description="Use the Quick Create Project panel on the right to create one, or enable 'Continue without a project'."
                  />
                ) : (
                  <div className="grid max-h-56 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                    {filteredProjects.map((p) => {
                      const active = selectedProjectId === p.id
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setSelectedProjectId(p.id)}
                          className={`rounded-lg border p-3 text-left transition-colors ${
                            active
                              ? 'border-blue-500 bg-blue-50/70 ring-1 ring-blue-500/30'
                              : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-sm font-medium text-slate-900">
                              {p.name}
                            </span>
                            {p.category && (
                              <span className="shrink-0 rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-medium text-slate-700">
                                {p.category}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                            {p.description || 'No description provided'}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </Card>

          {/* 4. Verification Query */}
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-900">2. Verification Query</h2>
              {queryText.length > 0 && (
                <button
                  type="button"
                  onClick={() => setQueryText('')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
                >
                  <X className="h-3.5 w-3.5" /> Clear query
                </button>
              )}
            </div>

            <div className="mt-3">
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Verification Category
              </label>
              <select
                value={verificationCategory}
                onChange={(e) => setVerificationCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-medium text-slate-700">
                  Claim or Multi-Part Statement
                </label>
                <span
                  className={`font-mono text-xs ${
                    trimmedQueryLen > 5000
                      ? 'text-rose-600'
                      : trimmedQueryLen >= 10
                        ? 'text-emerald-600'
                        : 'text-slate-400'
                  }`}
                >
                  {queryText.length} / 5000 (min 10)
                </span>
              </div>
              <textarea
                rows={6}
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Enter a single claim or complex multi-part statement to verify..."
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="mt-3">
              <p className="mb-1.5 flex items-center gap-1 text-xs font-medium text-slate-500">
                <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                Example multi-part queries:
              </p>
              <div className="flex flex-wrap gap-2">
                {EXAMPLE_QUERIES.map((ex) => (
                  <button
                    key={ex.label}
                    type="button"
                    onClick={() => {
                      setQueryText(ex.text)
                      setVerificationCategory(ex.category)
                    }}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* 5. Collapsible Verification Settings */}
          <Card>
            <button
              type="button"
              onClick={() => setAdvancedOpen((v) => !v)}
              className="flex w-full items-center justify-between text-left"
            >
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  3. Verification Configuration
                </h2>
                <p className="text-xs text-slate-500">
                  Priority: {priority} · Depth: {researchDepth} · Evidence: {preferredEvidenceType}
                </p>
              </div>
              {advancedOpen ? (
                <ChevronUp className="h-4 w-4 text-slate-500" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-500" />
              )}
            </button>

            {advancedOpen && (
              <div className="mt-4 space-y-4 border-t border-slate-200 pt-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">
                      Priority
                    </label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as typeof priority)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">
                      Research Depth
                    </label>
                    <select
                      value={researchDepth}
                      onChange={(e) => setResearchDepth(e.target.value as typeof researchDepth)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    >
                      {DEPTHS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">
                      Preferred Evidence
                    </label>
                    <select
                      value={preferredEvidenceType}
                      onChange={(e) =>
                        setPreferredEvidenceType(e.target.value as typeof preferredEvidenceType)
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    >
                      {EVIDENCE_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Optional Background Context
                  </label>
                  <textarea
                    rows={3}
                    value={backgroundContext}
                    onChange={(e) => setBackgroundContext(e.target.value)}
                    placeholder="Provide timeframe constraints, jurisdiction, or domain context for future agents..."
                    className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            )}
          </Card>

          {/* 6. Source Management */}
          <Card>
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Link2 className="h-4 w-4 text-blue-600" />
              4. Supplied Source URLs (Optional)
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Attach reference URLs for future agent retrieval. URLs are stored as pending and are
              not fetched or verified until external agents run.
            </p>

            <div className="mt-3 flex gap-2">
              <input
                type="url"
                value={sourceInput}
                onChange={(e) => setSourceInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddSource()
                  }
                }}
                placeholder="https://example.org/primary-report"
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
              <Button type="button" variant="secondary" onClick={handleAddSource}>
                <Plus className="h-4 w-4" /> Add URL
              </Button>
            </div>
            {sourceError && <p className="mt-1.5 text-xs text-rose-600">{sourceError}</p>}

            {sourceUrls.length > 0 && (
              <ul className="mt-3 space-y-2">
                {sourceUrls.map((url, idx) => (
                  <li
                    key={url}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="truncate font-mono text-slate-700">{url}</span>
                      <span className="shrink-0 rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] text-slate-600">
                        Pending retrieval
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveSource(idx)}
                      className="text-slate-400 hover:text-rose-600"
                      title="Remove source"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        {/* Right Sticky Column: Readiness Summary + Submit + Quick Create Project */}
        <div className="space-y-6">
          {/* 7. Verification Readiness Summary */}
          <Card>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Verification Readiness</h2>
              <span className="font-mono text-xs font-semibold text-blue-600">
                {completenessScore}%
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{ width: `${completenessScore}%` }}
              />
            </div>

            <dl className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Project</dt>
                <dd className="truncate font-medium text-slate-800">
                  {continueWithoutProject
                    ? 'Standalone (No Project)'
                    : selectedProject?.name || 'Not selected'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Query Length</dt>
                <dd className="font-mono text-slate-800">{trimmedQueryLen} chars</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Category</dt>
                <dd className="font-medium text-slate-800">{verificationCategory}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Depth / Priority</dt>
                <dd className="font-medium text-slate-800">
                  {researchDepth} · {priority}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Supplied Sources</dt>
                <dd className="font-mono text-slate-800">{sourceUrls.length}</dd>
              </div>
            </dl>

            {warnings.length > 0 && (
              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800">
                <p className="font-medium">Before submitting:</p>
                <ul className="mt-1 list-disc pl-4">
                  {warnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* 8. Submit Button */}
            <Button
              type="submit"
              disabled={warnings.length > 0 || submitQueryMutation.isPending}
              className="mt-4 w-full"
            >
              <Send className="h-4 w-4" />
              {submitQueryMutation.isPending ? 'Submitting...' : 'Submit Verification Query'}
            </Button>
          </Card>

          {/* 9. Quick Create Project Panel */}
          <Card>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <FolderPlus className="h-4 w-4 text-blue-600" />
              Quick Create Project
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Create and auto-select a project without losing your current query.
            </p>
            <div className="mt-4 space-y-3">
              <input
                type="text"
                value={newProjName}
                onChange={(e) => setNewProjName(e.target.value)}
                placeholder="Project name (required)"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
              <textarea
                rows={2}
                value={newProjDesc}
                onChange={(e) => setNewProjDesc(e.target.value)}
                placeholder="Description (optional)"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
              <select
                value={newProjCategory}
                onChange={(e) => setNewProjCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newProjTags}
                onChange={(e) => setNewProjTags(e.target.value)}
                placeholder="Tags (comma-separated, optional)"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
              <Button
                type="button"
                variant="secondary"
                className="w-full"
                disabled={newProjName.trim().length < 2 || createProjectMutation.isPending}
                onClick={() => createProjectMutation.mutate()}
              >
                {createProjectMutation.isPending ? 'Creating...' : 'Create & Select Project'}
              </Button>
            </div>
          </Card>
        </div>
      </form>
    </div>
  )
}
