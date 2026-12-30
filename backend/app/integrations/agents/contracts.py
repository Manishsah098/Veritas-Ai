from abc import ABC, abstractmethod

from app.integrations.agents.schemas import AgentInputPayload, AgentOutputPayload, AgentRoleEnum


class AgentContract(ABC):
    """
    Abstract integration contract that every external VERITAS AI agent must implement.

    Agents are developed independently (Researcher, Adversarial Challenger,
    Evidence Verification) and registered with AgentRegistryAdapter without
    modifying core application business logic.
    """

    @property
    @abstractmethod
    def role(self) -> AgentRoleEnum:
        """Return the canonical role identifier of this agent."""

    @abstractmethod
    async def execute(self, payload: AgentInputPayload) -> AgentOutputPayload:
        """
        Execute agent reasoning on the structured input payload and return
        a validated AgentOutputPayload.
        """
