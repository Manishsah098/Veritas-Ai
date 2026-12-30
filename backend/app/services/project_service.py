from datetime import datetime, timezone
from math import ceil
from typing import Optional
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ForbiddenError, NotFoundError
from app.models.project import Project
from app.models.user import User, UserRole
from app.repositories.audit_repository import AuditRepository
from app.repositories.project_repository import ProjectRepository
from app.schemas.common import PaginatedResponse
from app.schemas.project import ProjectCreate, ProjectResponse, ProjectUpdate
from app.utils import sanitize_text


class ProjectService:
    """Manages verification workspace projects with strict ownership checks."""

    def __init__(self, db: AsyncSession) -> None:
        self.db = db
        self.projects = ProjectRepository(db)
        self.audit = AuditRepository(db)

    async def create_project(
        self, owner: User, payload: ProjectCreate, ip_address: Optional[str] = None
    ) -> Project:
        cleaned_tags = [sanitize_text(t) for t in payload.tags if t.strip()][:15]
        project = Project(
            owner_id=owner.id,
            name=sanitize_text(payload.name),
            description=sanitize_text(payload.description) if payload.description else None,
            category=sanitize_text(payload.category) if payload.category else None,
            tags=cleaned_tags,
            metadata_json=payload.metadata_json,
        )
        created = await self.projects.create(project)
        await self.audit.record(
            action="project.created",
            resource_type="project",
            user_id=owner.id,
            resource_id=str(created.id),
            details={"name": created.name, "category": created.category},
            ip_address=ip_address,
        )
        return created

    async def list_projects(
        self,
        owner: User,
        page: int,
        page_size: int,
        search: Optional[str] = None,
        category: Optional[str] = None,
    ) -> PaginatedResponse[ProjectResponse]:
        items, total = await self.projects.list_by_owner(
            owner.id, page, page_size, search=search, category=category
        )
        return PaginatedResponse(
            items=[ProjectResponse.model_validate(item) for item in items],
            total=total,
            page=page,
            page_size=page_size,
            pages=max(1, ceil(total / page_size)),
        )

    async def get_project(self, project_id: UUID, actor: User) -> Project:
        project = await self.projects.get_by_id(project_id)
        if project is None:
            raise NotFoundError("Project", project_id)
        if project.owner_id != actor.id and actor.role != UserRole.ADMIN:
            raise ForbiddenError("You do not have access to this project")
        return project

    async def update_project(
        self, project_id: UUID, actor: User, payload: ProjectUpdate, ip_address: Optional[str] = None
    ) -> Project:
        project = await self.get_project(project_id, actor)
        if payload.name is not None:
            project.name = sanitize_text(payload.name)
        if payload.description is not None:
            project.description = sanitize_text(payload.description)
        if payload.category is not None:
            project.category = sanitize_text(payload.category)
        if payload.tags is not None:
            project.tags = [sanitize_text(t) for t in payload.tags if t.strip()][:15]
        if payload.metadata_json is not None:
            project.metadata_json = payload.metadata_json
        await self.db.flush()
        await self.db.refresh(project)
        await self.audit.record(
            action="project.updated",
            resource_type="project",
            user_id=actor.id,
            resource_id=str(project.id),
            ip_address=ip_address,
        )
        return project

    async def delete_project(
        self, project_id: UUID, actor: User, ip_address: Optional[str] = None
    ) -> None:
        project = await self.get_project(project_id, actor)
        project.deleted_at = datetime.now(timezone.utc)
        await self.db.flush()
        await self.audit.record(
            action="project.deleted",
            resource_type="project",
            user_id=actor.id,
            resource_id=str(project.id),
            ip_address=ip_address,
        )
