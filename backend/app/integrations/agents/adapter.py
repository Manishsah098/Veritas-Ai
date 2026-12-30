from typing import Dict, Optional

from app.core.exceptions import AgentNotConfiguredError
from app.integrations.agents.contracts import AgentContract
from app.integrations.agents.schemas import (
    AgentConnectionState,
    AgentHealthStatus,
    AgentInputPayload,
    AgentOutputPayload,
    AgentRoleEnum,
    AgentRoleStatus,
)

_ROLE_LABELS: Dict[AgentRoleEnum, str] = {
    AgentRoleEnum.RESEARCHER: "Researcher Agent",
    AgentRoleEnum.ADVERSARIAL_CHALLENGER: "Adversarial Challenger Agent",
    AgentRoleEnum.EVIDENCE_VERIFICATION: "Evidence Verification Agent",
}


class AgentRegistryAdapter:
    """
    Decoupled adapter managing external AI agent registrations.

    By default, zero agents are registered. Any attempt to execute an
    unregistered agent raises AgentNotConfiguredError (HTTP 503) rather than
    fabricating or simulating AI responses.
    """

    def __init__(self) -> None:
        self._agents: Dict[AgentRoleEnum, AgentContract] = {}
        self._errors: Dict[AgentRoleEnum, str] = {}

    def register_agent(self, agent: AgentContract) -> None:
        """Register an external agent implementation for its declared role."""
        self._agents[agent.role] = agent
        self._errors.pop(agent.role, None)

    def report_agent_error(self, role: AgentRoleEnum, error_detail: str) -> None:
        """Record an explicit connection or health error for an agent role."""
        self._errors[role] = error_detail

    def unregister_agent(self, role: AgentRoleEnum) -> None:
        """Remove a registered agent implementation."""
        self._agents.pop(role, None)
        self._errors.pop(role, None)

    def clear(self) -> None:
        """Clear all registered agents (useful in isolated tests)."""
        self._agents.clear()
        self._errors.clear()

    def is_configured(self, role: Optional[AgentRoleEnum] = None) -> bool:
        if role is not None:
            return role in self._agents
        return len(self._agents) == len(AgentRoleEnum)

    def get_status(self) -> AgentHealthStatus:
        registered = list(self._agents.keys())
        missing = [r for r in AgentRoleEnum if r not in self._agents]
        configured = len(missing) == 0 and len(self._errors) == 0

        role_statuses: list[AgentRoleStatus] = []
        for role in AgentRoleEnum:
            if role in self._errors:
                role_statuses.append(
                    AgentRoleStatus(
                        role=role,
                        label=_ROLE_LABELS[role],
                        status=AgentConnectionState.ERROR,
                        detail=self._errors[role],
                    )
                )
            elif role in self._agents:
                role_statuses.append(
                    AgentRoleStatus(
                        role=role,
                        label=_ROLE_LABELS[role],
                        status=AgentConnectionState.CONNECTED,
                        detail="Connected and ready for orchestration.",
                    )
                )
            else:
                role_statuses.append(
                    AgentRoleStatus(
                        role=role,
                        label=_ROLE_LABELS[role],
                        status=AgentConnectionState.NOT_CONNECTED,
                        detail="Awaiting external agent registration.",
                    )
                )

        message = (
            "All three VERITAS AI agents are connected."
            if configured
            else (
                "Agent service is not connected. Missing roles: "
                + ", ".join(r.value for r in missing)
            )
        )
        return AgentHealthStatus(
            configured=configured,
            registered_roles=registered,
            missing_roles=missing,
            agents=role_statuses,
            message=message,
        )

    async def execute_agent(
        self, role: AgentRoleEnum, payload: AgentInputPayload
    ) -> AgentOutputPayload:
        agent = self._agents.get(role)
        if agent is None:
            raise AgentNotConfiguredError(role.value)
        return await agent.execute(payload)


_global_adapter = AgentRegistryAdapter()


def get_agent_adapter() -> AgentRegistryAdapter:
    """Return the singleton AgentRegistryAdapter instance."""
    return _global_adapter
