// Sample AI evaluation case (run with `npm test` or a dedicated eval runner).
import { dispatchAgentTask } from "../orchestrator/router.js";

export async function runSampleEval(): Promise<boolean> {
  const result = await dispatchAgentTask({
    id: "eval-1",
    from: "user",
    to: "planner",
    instruction: "Plan a user login flow",
  });
  return result.agent === "planner" && result.output.length > 0;
}
