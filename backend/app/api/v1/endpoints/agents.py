from fastapi import APIRouter, Depends

from app.api.deps import get_current_user
from app.integrations.agents.adapter import get_agent_adapter
from app.integrations.agents.schemas import (
    AgentHealthStatus,
    AgentInputPayload,
    AgentOutputPayload,
    AgentRoleEnum,
)
from app.models.user import User

router = APIRouter(prefix="/agents", tags=["Agent Integration"])


@router.get("/status", response_model=AgentHealthStatus)
async def get_agents_status(
    current_user: User = Depends(get_current_user),
) -> AgentHealthStatus:
    return get_agent_adapter().get_status()


@router.post("/{role}/execute", response_model=AgentOutputPayload)
async def execute_registered_agent(
    role: AgentRoleEnum,
    payload: AgentInputPayload,
    current_user: User = Depends(get_current_user),
) -> AgentOutputPayload:
    """
    Invoke an externally registered agent through AgentRegistryAdapter.
    Returns HTTP 503 agent_not_configured if the external agent is not connected.
    """
    return await get_agent_adapter().execute_agent(role, payload)
