// Agent-to-Agent (A2A) message and task contract.
// Edit this schema as you add custom agent roles or structured payloads.

export type AgentRole = "planner" | "researcher" | "writer";

export interface AgentTask {
  id: string;
  from: AgentRole | "user";
  to: AgentRole;
  instruction: string;
  context?: Record<string, unknown>;
}

export interface AgentResult {
  taskId: string;
  agent: AgentRole;
  output: string;
  nextAgent?: AgentRole;
}
