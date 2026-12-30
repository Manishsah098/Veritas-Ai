export type UserRole = 'user' | 'researcher' | 'admin'

export interface User {
  id: string
  email: string
  full_name: string
  first_name?: string | null
  last_name?: string | null
  phone_number?: string | null
  role: UserRole
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  pages: number
}

export interface Project {
  id: string
  owner_id: string
  name: string
  description: string | null
  category: string | null
  tags: string[]
  metadata_json: Record<string, unknown>
  created_at: string
  updated_at: string
}

export type QueryStatus =
  | 'submitted'
  | 'pending'
  | 'processing'
  | 'awaiting_agents'
  | 'under_review'
  | 'completed'
  | 'failed'

export interface SuppliedSourceItem {
  url: string
  canonical_url: string
  domain: string | null
  retrieved: boolean
  verification_status: string
}

export interface VerificationConfig {
  priority: 'Low' | 'Normal' | 'High'
  research_depth: 'Standard' | 'Detailed' | 'Comprehensive'
  preferred_evidence_type:
    | 'Academic'
    | 'Government'
    | 'Primary Sources'
    | 'Reputable Publications'
    | 'All Sources'
  background_context: string | null
}

export interface QueryItem {
  id: string
  project_id: string | null
  user_id: string
  query_text: string
  verification_category: string
  verification_config: Partial<VerificationConfig>
  supplied_sources: SuppliedSourceItem[]
  status: QueryStatus
  metadata_json: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface QueryCreatePayload {
  project_id: string | null
  query_text: string
  verification_category: string
  priority: 'Low' | 'Normal' | 'High'
  research_depth: 'Standard' | 'Detailed' | 'Comprehensive'
  preferred_evidence_type:
    | 'Academic'
    | 'Government'
    | 'Primary Sources'
    | 'Reputable Publications'
    | 'All Sources'
  background_context?: string
  source_urls: string[]
  idempotency_key: string
}

export interface QueryStatusResponse {
  query_id: string
  status: QueryStatus
  agent_integration_connected: boolean
  claims_count: number
  debates_count: number
  has_verdict: boolean
  message: string
}

export type ClaimStatus =
  | 'Pending'
  | 'Supported'
  | 'Contradicted'
  | 'Partially Supported'
  | 'Inconclusive'

export interface Claim {
  id: string
  query_id: string
  claim_text: string
  status: ClaimStatus
  uncertainty_score: number | null
  evidence_sufficiency: number | null
  contradiction_count: number
  investigation_status: string
  re_evaluation_required: boolean
  execution_history: Array<Record<string, unknown>>
  metadata_json: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface ClaimDependency {
  id: string
  parent_claim_id: string
  child_claim_id: string
  dependency_type: string
  dependency_strength: number
  created_at: string
}

export interface ClaimGraphResponse {
  query_id: string
  claims: Claim[]
  dependencies: ClaimDependency[]
}

export interface SourceItem {
  id: string
  url: string
  canonical_url: string
  title: string | null
  domain: string | null
  publication_date: string | null
  content_hash: string
  duplicate_group_id: string | null
  near_duplicate_of_id: string | null
  similarity_score: number | null
  reliability_metadata: Record<string, unknown>
  provenance_metadata: Record<string, unknown>
  created_at: string
}

export type EvidenceVerificationStatus = 'unverified' | 'verified' | 'disputed' | 'rejected'
export type EvidenceStance = 'supporting' | 'contradicting' | 'neutral'

export interface EvidenceItem {
  id: string
  source_id: string
  extracted_passage: string
  passage_hash: string
  retrieval_timestamp: string
  evidence_type: string
  verification_status: EvidenceVerificationStatus
  provenance_info: Record<string, unknown>
  metadata_json: Record<string, unknown>
  source: SourceItem | null
  created_at: string
}

export interface ClaimEvidenceLink {
  id: string
  claim_id: string
  evidence_id: string
  stance: EvidenceStance
  citation_reference: string | null
  confidence_score: number | null
  traceability_metadata: Record<string, unknown>
  evidence: EvidenceItem | null
  created_at: string
}

export interface DuplicateGroup {
  duplicate_group_id: string
  content_hash: string
  sources: SourceItem[]
}

export interface DebateMessage {
  id: string
  debate_id: string
  query_id: string
  claim_id: string | null
  round_number: number
  agent_role: string
  message_content: string
  position_before: string | null
  position_after: string | null
  evidence_references: string[]
  execution_metadata: Record<string, unknown>
  created_at: string
}

export interface DebateItem {
  id: string
  query_id: string
  claim_id: string | null
  current_round: number
  max_rounds: number
  status: string
  adaptive_metadata: Record<string, unknown>
  messages: DebateMessage[]
  created_at: string
  updated_at: string
}

export type OverallVerdict = 'Supported' | 'Refuted' | 'Partially Supported' | 'Inconclusive'

export interface VerdictItem {
  id: string
  query_id: string
  overall_verdict: OverallVerdict
  explanation: string
  unresolved_claims: Array<Record<string, unknown>>
  claim_verdicts_summary: Array<Record<string, unknown>>
  provenance_summary: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface QueryResultsResponse {
  query: QueryItem
  claims: Claim[]
  verdict: VerdictItem | null
  agent_integration_connected: boolean
}

export interface AuditLogItem {
  id: string
  user_id: string | null
  action: string
  resource_type: string
  resource_id: string | null
  details: Record<string, unknown>
  ip_address: string | null
  created_at: string
}

export interface AgentRoleStatus {
  role: string
  label: string
  status: 'connected' | 'not_connected' | 'error'
  detail: string
}

export interface AgentHealthStatus {
  configured: boolean
  registered_roles: string[]
  missing_roles: string[]
  agents: AgentRoleStatus[]
  message: string
}
