"""upgrade projects and queries for verification workspace

Revision ID: 0002_upgrade_projects_and_queries
Revises: 0001_initial_schema
Create Date: 2026-12-30

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "0002_upgrade_projects_and_queries"
down_revision: Union[str, None] = "0001_initial_schema"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    is_pg = bind.dialect.name == "postgresql"
    json_type = postgresql.JSONB() if is_pg else sa.JSON()

    op.add_column("projects", sa.Column("category", sa.String(100), nullable=True))
    op.add_column(
        "projects",
        sa.Column("tags", json_type, nullable=False, server_default="[]"),
    )
    op.create_index("ix_projects_category", "projects", ["category"])

    op.alter_column("queries", "project_id", nullable=True)
    op.add_column(
        "queries",
        sa.Column(
            "verification_category",
            sa.String(100),
            nullable=False,
            server_default="General Knowledge",
        ),
    )
    op.add_column(
        "queries",
        sa.Column("verification_config", json_type, nullable=False, server_default="{}"),
    )
    op.add_column(
        "queries",
        sa.Column("supplied_sources", json_type, nullable=False, server_default="[]"),
    )
    op.add_column("queries", sa.Column("idempotency_key", sa.String(128), nullable=True))
    op.create_index("ix_queries_verification_category", "queries", ["verification_category"])
    op.create_index("ix_queries_idempotency_key", "queries", ["idempotency_key"])
    op.create_unique_constraint(
        "uq_query_user_idempotency", "queries", ["user_id", "idempotency_key"]
    )


def downgrade() -> None:
    op.drop_constraint("uq_query_user_idempotency", "queries", type_="unique")
    op.drop_index("ix_queries_idempotency_key", table_name="queries")
    op.drop_index("ix_queries_verification_category", table_name="queries")
    op.drop_column("queries", "idempotency_key")
    op.drop_column("queries", "supplied_sources")
    op.drop_column("queries", "verification_config")
    op.drop_column("queries", "verification_category")
    op.alter_column("queries", "project_id", nullable=False)

    op.drop_index("ix_projects_category", table_name="projects")
    op.drop_column("projects", "tags")
    op.drop_column("projects", "category")
