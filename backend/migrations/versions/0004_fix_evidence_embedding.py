"""Fix evidence embedding column type."""

from alembic import op
import sqlalchemy as sa
from pgvector.sqlalchemy import Vector

revision = "0004_fix_evidence_embedding"
down_revision = "0003_add_user_contact_fields"
branch_labels = None
depends_on = None


def upgrade():
    op.execute("CREATE EXTENSION IF NOT EXISTS vector")

    op.alter_column(
        "evidence",
        "embedding",
        existing_type=sa.JSON(),
        type_=Vector(1536),
        postgresql_using=(
            "CASE WHEN embedding IS NULL THEN NULL "
            "ELSE embedding::text::vector END"
        ),
    )


def downgrade():
    op.alter_column(
        "evidence",
        "embedding",
        existing_type=Vector(1536),
        type_=sa.JSON(),
        postgresql_using=(
            "CASE WHEN embedding IS NULL THEN NULL "
            "ELSE to_jsonb(embedding::text) END"
        ),
    )