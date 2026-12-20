// Planner agent: breaks a user request into structured steps.
import type { AgentResult, AgentTask } from "../orchestrator/a2a-protocol.js";
import { getActiveModelConfig } from "../provider.js";

export async function runPlannerAgent(task: AgentTask): Promise<AgentResult> {
  const { provider, model } = getActiveModelConfig();
  return {
    taskId: task.id,
    agent: "planner",
    output: `[${provider}/${model}] Planned steps for: ${task.instruction}`,
    nextAgent: "researcher",
  };
}
