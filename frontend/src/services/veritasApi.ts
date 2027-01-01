import { apiRequest } from '@/services/apiClient'
import type {
  AgentHealthStatus,
  AuditLogItem,
  Claim,
  ClaimEvidenceLink,
  ClaimGraphResponse,
  DebateItem,
  DuplicateGroup,
  EvidenceItem,
  PaginatedResponse,
  Project,
  QueryCreatePayload,
  QueryItem,
  QueryResultsResponse,
  QueryStatusResponse,
  TokenResponse,
  User,
  VerdictItem,
} from '@/types/api'

export const veritasApi = {
  // Auth
  register: (data: {
    email: string
    full_name?: string
    first_name?: string
    last_name?: string
    phone_number?: string
    password: string
  }) =>
    apiRequest<User>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: { email: string; password: string }) =>
    apiRequest<TokenResponse>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  googleAuth: (credential: string) =>
    apiRequest<TokenResponse>('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ credential }),
    }),
  logout: (refresh_token?: string | null) =>
    apiRequest<{ message: string }>('/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refresh_token: refresh_token || null }),
    }),
  getMe: () => apiRequest<User>('/auth/me'),

  // Users
  updateProfile: (data: { full_name: string }) =>
    apiRequest<User>('/users/me', { method: 'PATCH', body: JSON.stringify(data) }),
  changePassword: (data: { current_password: string; new_password: string }) =>
    apiRequest<{ message: string }>('/users/me/password', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Projects
  listProjects: (page = 1, pageSize = 50, search?: string, category?: string) => {
    const qs = new URLSearchParams({ page: String(page), page_size: String(pageSize) })
    if (search) qs.set('search', search)
    if (category) qs.set('category', category)
    return apiRequest<PaginatedResponse<Project>>(`/projects?${qs.toString()}`)
  },
  createProject: (data: {
    name: string
    description?: string
    category?: string
    tags?: string[]
  }) => apiRequest<Project>('/projects', { method: 'POST', body: JSON.stringify(data) }),
  deleteProject: (id: string) =>
    apiRequest<{ message: string }>(`/projects/${id}`, { method: 'DELETE' }),

  // Queries
  submitQuery: (data: QueryCreatePayload) =>
    apiRequest<QueryItem>('/queries', {
      method: 'POST',
      headers: { 'Idempotency-Key': data.idempotency_key },
      body: JSON.stringify(data),
    }),
  listQueries: (params: {
    page?: number
    page_size?: number
    project_id?: string
    status?: string
    search?: string
  } = {}) => {
    const qs = new URLSearchParams()
    if (params.page) qs.set('page', String(params.page))
    if (params.page_size) qs.set('page_size', String(params.page_size))
    if (params.project_id) qs.set('project_id', params.project_id)
    if (params.status) qs.set('status', params.status)
    if (params.search) qs.set('search', params.search)
    return apiRequest<PaginatedResponse<QueryItem>>(`/queries?${qs.toString()}`)
  },
  getQuery: (id: string) => apiRequest<QueryItem>(`/queries/${id}`),
  getQueryStatus: (id: string) => apiRequest<QueryStatusResponse>(`/queries/${id}/status`),
  getQueryResults: (id: string) => apiRequest<QueryResultsResponse>(`/queries/${id}/results`),

  // Claims & Graph
  listQueryClaims: (queryId: string) =>
    apiRequest<PaginatedResponse<Claim>>(`/queries/${queryId}/claims`),
  getClaimGraph: (queryId: string) =>
    apiRequest<ClaimGraphResponse>(`/queries/${queryId}/claims/graph`),
  getClaimEvidence: (claimId: string) =>
    apiRequest<ClaimEvidenceLink[]>(`/claims/${claimId}/evidence`),

  // Evidence & Copy Check
  listEvidence: (page = 1, pageSize = 20, verificationStatus?: string) => {
    const qs = new URLSearchParams({ page: String(page), page_size: String(pageSize) })
    if (verificationStatus) qs.set('verification_status', verificationStatus)
    return apiRequest<PaginatedResponse<EvidenceItem>>(`/evidence?${qs.toString()}`)
  },
  listDuplicateGroups: () => apiRequest<DuplicateGroup[]>('/evidence/duplicates'),

  // Debates
  getQueryDebates: (queryId: string) => apiRequest<DebateItem[]>(`/queries/${queryId}/debate`),

  // Verdicts & Audit
  getQueryVerdict: (queryId: string) => apiRequest<VerdictItem>(`/queries/${queryId}/verdict`),
  listAuditLogs: (page = 1, pageSize = 20) =>
    apiRequest<PaginatedResponse<AuditLogItem>>(`/history/audit?page=${page}&page_size=${pageSize}`),

  // Agents status
  getAgentsStatus: () => apiRequest<AgentHealthStatus>('/agents/status'),
}
