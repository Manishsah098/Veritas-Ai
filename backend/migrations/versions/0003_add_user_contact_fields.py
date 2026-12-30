"""add first_name, last_name, phone_number to users

Revision ID: 0003_add_user_contact_fields
Revises: 0002_upgrade_projects_and_queries
Create Date: 2026-12-30

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0003_add_user_contact_fields"
down_revision: Union[str, None] = "0002_upgrade_projects_and_queries"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("users", sa.Column("first_name", sa.String(75), nullable=True))
    op.add_column("users", sa.Column("last_name", sa.String(75), nullable=True))
    op.add_column("users", sa.Column("phone_number", sa.String(32), nullable=True))


def downgrade() -> None:
    op.drop_column("users", "phone_number")
    op.drop_column("users", "last_name")
    op.drop_column("users", "first_name")
