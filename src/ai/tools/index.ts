// Registry of least-privilege function tools available to runtime AI agents.

export interface AgentTool {
  name: string;
  description: string;
  execute: (args: Record<string, unknown>) => Promise<unknown>;
}

export const agentTools: AgentTool[] = [
  {
    name: "get_server_time",
    description: "Returns the current server ISO timestamp.",
    async execute() {
      return { now: new Date().toISOString() };
    },
  },
];
