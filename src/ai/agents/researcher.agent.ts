// Researcher agent: gathers context from tools, MCP, or RAG.
import type { AgentResult, AgentTask } from "../orchestrator/a2a-protocol.js";
import { getActiveModelConfig } from "../provider.js";

export async function runResearcherAgent(task: AgentTask): Promise<AgentResult> {
  const { provider, model } = getActiveModelConfig();
  return {
    taskId: task.id,
    agent: "researcher",
    output: `[${provider}/${model}] Researched context for: ${task.instruction}`,
    nextAgent: "writer",
  };
}
