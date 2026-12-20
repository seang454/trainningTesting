// Writer agent: produces the final user-facing response.
import type { AgentResult, AgentTask } from "../orchestrator/a2a-protocol.js";
import { getActiveModelConfig } from "../provider.js";

export async function runWriterAgent(task: AgentTask): Promise<AgentResult> {
  const { provider, model } = getActiveModelConfig();
  return {
    taskId: task.id,
    agent: "writer",
    output: `[${provider}/${model}] Drafted final response for: ${task.instruction}`,
  };
}
