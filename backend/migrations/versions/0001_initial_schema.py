"""initial schema

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-12-30

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "0001_initial_schema"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    is_pg = bind.dialect.name == "postgresql"
    if is_pg:
        op.execute("CREATE EXTENSION IF NOT EXISTS vector")

    uuid_type = postgresql.UUID(as_uuid=True) if is_pg else sa.String(length=36)
    json_type = postgresql.JSONB() if is_pg else sa.JSON()

    op.create_table(
        "users",
        sa.Column("id", uuid_type, primary_key=True),
        sa.Column("email", sa.String(320), nullable=False, unique=True),
        sa.Column("full_name", sa.String(150), nullable=False),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column("role", sa.Enum("user", "researcher", "admin", name="userrole"), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)
    op.create_index("ix_users_deleted_at", "users", ["deleted_at"])

    op.create_table(
        "refresh_tokens",
        sa.Column("id", uuid_type, primary_key=True),
        sa.Column("user_id", uuid_type, sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("jti", sa.String(64), nullable=False, unique=True),
        sa.Column("token_hash", sa.String(64), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("replaced_by_jti", sa.String(64), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_refresh_tokens_user_id", "refresh_tokens", ["user_id"])
    op.create_index("ix_refresh_tokens_jti", "refresh_tokens", ["jti"], unique=True)

    op.create_table(
        "projects",
        sa.Column("id", uuid_type, primary_key=True),
        sa.Column("owner_id", uuid_type, sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("name", sa.String(200), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("metadata_json", json_type, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_projects_owner_id", "projects", ["owner_id"])
    op.create_index("ix_projects_name", "projects", ["name"])
    op.create_index("ix_projects_deleted_at", "projects", ["deleted_at"])

    op.create_table(
        "queries",
        sa.Column("id", uuid_type, primary_key=True),
        sa.Column("project_id", uuid_type, sa.ForeignKey("projects.id", ondelete="CASCADE"), nullable=False),
        sa.Column("user_id", uuid_type, sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("query_text", sa.Text(), nullable=False),
        sa.Column(
            "status",
            sa.Enum("pending", "processing", "awaiting_agents", "completed", "failed", name="querystatus"),
            nullable=False,
        ),
        sa.Column("metadata_json", json_type, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_queries_project_id", "queries", ["project_id"])
    op.create_index("ix_queries_user_id", "queries", ["user_id"])
    op.create_index("ix_queries_status", "queries", ["status"])
    op.create_index("ix_queries_deleted_at", "queries", ["deleted_at"])

    op.create_table(
        "claims",
        sa.Column("id", uuid_type, primary_key=True),
        sa.Column("query_id", uuid_type, sa.ForeignKey("queries.id", ondelete="CASCADE"), nullable=False),
        sa.Column("claim_text", sa.Text(), nullable=False),
        sa.Column(
            "status",
            sa.Enum(
                "Pending",
                "Supported",
                "Contradicted",
                "Partially Supported",
                "Inconclusive",
                name="claimstatus",
            ),
            nullable=False,
        ),
        sa.Column("uncertainty_score", sa.Float(), nullable=True),
        sa.Column("evidence_sufficiency", sa.Float(), nullable=True),
        sa.Column("contradiction_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("investigation_status", sa.String(64), nullable=False),
        sa.Column("re_evaluation_required", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("execution_history", json_type, nullable=False),
        sa.Column("metadata_json", json_type, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_claims_query_id", "claims", ["query_id"])
    op.create_index("ix_claims_status", "claims", ["status"])

    op.create_table(
        "claim_dependencies",
        sa.Column("id", uuid_type, primary_key=True),
        sa.Column("parent_claim_id", uuid_type, sa.ForeignKey("claims.id", ondelete="CASCADE"), nullable=False),
        sa.Column("child_claim_id", uuid_type, sa.ForeignKey("claims.id", ondelete="CASCADE"), nullable=False),
        sa.Column(
            "dependency_type",
            sa.Enum("foundational", "causal", "temporal", "definitional", "supporting", name="dependencytype"),
            nullable=False,
        ),
        sa.Column("dependency_strength", sa.Float(), nullable=False),
        sa.Column("metadata_json", json_type, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint("parent_claim_id", "child_claim_id", name="uq_claim_dependency_pair"),
    )

    op.create_table(
        "sources",
        sa.Column("id", uuid_type, primary_key=True),
        sa.Column("url", sa.Text(), nullable=False),
        sa.Column("canonical_url", sa.String(2048), nullable=False),
        sa.Column("title", sa.String(500), nullable=True),
        sa.Column("domain", sa.String(255), nullable=True),
        sa.Column("publication_date", sa.DateTime(timezone=True), nullable=True),
        sa.Column("content_hash", sa.String(64), nullable=False),
        sa.Column("duplicate_group_id", uuid_type, nullable=True),
        sa.Column("near_duplicate_of_id", uuid_type, sa.ForeignKey("sources.id", ondelete="SET NULL"), nullable=True),
        sa.Column("similarity_score", sa.Float(), nullable=True),
        sa.Column("reliability_metadata", json_type, nullable=False),
        sa.Column("provenance_metadata", json_type, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_sources_canonical_url", "sources", ["canonical_url"])
    op.create_index("ix_sources_content_hash", "sources", ["content_hash"])
    op.create_index("ix_sources_duplicate_group_id", "sources", ["duplicate_group_id"])

    op.create_table(
        "evidence",
        sa.Column("id", uuid_type, primary_key=True),
        sa.Column("source_id", uuid_type, sa.ForeignKey("sources.id", ondelete="CASCADE"), nullable=False),
        sa.Column("extracted_passage", sa.Text(), nullable=False),
        sa.Column("passage_hash", sa.String(64), nullable=False),
        sa.Column("retrieval_timestamp", sa.DateTime(timezone=True), nullable=False),
        sa.Column("evidence_type", sa.String(64), nullable=False),
        sa.Column(
            "verification_status",
            sa.Enum("unverified", "verified", "disputed", "rejected", name="evidenceverificationstatus"),
            nullable=False,
        ),
        sa.Column("embedding", json_type, nullable=True),
        sa.Column("provenance_info", json_type, nullable=False),
        sa.Column("metadata_json", json_type, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_evidence_source_id", "evidence", ["source_id"])
    op.create_index("ix_evidence_passage_hash", "evidence", ["passage_hash"])

    op.create_table(
        "claim_evidence",
        sa.Column("id", uuid_type, primary_key=True),
        sa.Column("claim_id", uuid_type, sa.ForeignKey("claims.id", ondelete="CASCADE"), nullable=False),
        sa.Column("evidence_id", uuid_type, sa.ForeignKey("evidence.id", ondelete="CASCADE"), nullable=False),
        sa.Column(
            "stance",
            sa.Enum("supporting", "contradicting", "neutral", name="evidencestance"),
            nullable=False,
        ),
        sa.Column("citation_reference", sa.String(255), nullable=True),
        sa.Column("confidence_score", sa.Float(), nullable=True),
        sa.Column("traceability_metadata", json_type, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint("claim_id", "evidence_id", name="uq_claim_evidence_pair"),
    )

    op.create_table(
        "debates",
        sa.Column("id", uuid_type, primary_key=True),
        sa.Column("query_id", uuid_type, sa.ForeignKey("queries.id", ondelete="CASCADE"), nullable=False),
        sa.Column("claim_id", uuid_type, sa.ForeignKey("claims.id", ondelete="SET NULL"), nullable=True),
        sa.Column("current_round", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("max_rounds", sa.Integer(), nullable=False, server_default="3"),
        sa.Column("status", sa.String(64), nullable=False),
        sa.Column("adaptive_metadata", json_type, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "debate_messages",
        sa.Column("id", uuid_type, primary_key=True),
        sa.Column("debate_id", uuid_type, sa.ForeignKey("debates.id", ondelete="CASCADE"), nullable=False),
        sa.Column("query_id", uuid_type, sa.ForeignKey("queries.id", ondelete="CASCADE"), nullable=False),
        sa.Column("claim_id", uuid_type, sa.ForeignKey("claims.id", ondelete="SET NULL"), nullable=True),
        sa.Column("round_number", sa.Integer(), nullable=False),
        sa.Column("agent_role", sa.String(64), nullable=False),
        sa.Column("message_content", sa.Text(), nullable=False),
        sa.Column("position_before", sa.String(64), nullable=True),
        sa.Column("position_after", sa.String(64), nullable=True),
        sa.Column("evidence_references", json_type, nullable=False),
        sa.Column("execution_metadata", json_type, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "verdicts",
        sa.Column("id", uuid_type, primary_key=True),
        sa.Column("query_id", uuid_type, sa.ForeignKey("queries.id", ondelete="CASCADE"), nullable=False, unique=True),
        sa.Column(
            "overall_verdict",
            sa.Enum("Supported", "Refuted", "Partially Supported", "Inconclusive", name="overallverdict"),
            nullable=False,
        ),
        sa.Column("explanation", sa.Text(), nullable=False),
        sa.Column("unresolved_claims", json_type, nullable=False),
        sa.Column("claim_verdicts_summary", json_type, nullable=False),
        sa.Column("provenance_summary", json_type, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "audit_logs",
        sa.Column("id", uuid_type, primary_key=True),
        sa.Column("user_id", uuid_type, sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("action", sa.String(100), nullable=False),
        sa.Column("resource_type", sa.String(100), nullable=False),
        sa.Column("resource_id", sa.String(100), nullable=True),
        sa.Column("details", json_type, nullable=False),
        sa.Column("ip_address", sa.String(64), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_audit_logs_user_id", "audit_logs", ["user_id"])
    op.create_index("ix_audit_logs_action", "audit_logs", ["action"])


def downgrade() -> None:
    for table in [
        "audit_logs",
        "verdicts",
        "debate_messages",
        "debates",
        "claim_evidence",
        "evidence",
        "sources",
        "claim_dependencies",
        "claims",
        "queries",
        "projects",
        "refresh_tokens",
        "users",
    ]:
        op.drop_table(table)
