// Routes tasks between specialized agents (Agent-to-Agent handoffs).
import type { AgentResult, AgentTask } from "./a2a-protocol.js";
import { runPlannerAgent } from "../agents/planner.agent.js";
import { runResearcherAgent } from "../agents/researcher.agent.js";
import { runWriterAgent } from "../agents/writer.agent.js";

export async function dispatchAgentTask(task: AgentTask): Promise<AgentResult> {
  switch (task.to) {
    case "planner":
      return runPlannerAgent(task);
    case "researcher":
      return runResearcherAgent(task);
    case "writer":
      return runWriterAgent(task);
  }
}
