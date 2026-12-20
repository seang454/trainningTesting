// App-level MCP server template (exposes your app's own tools to AI clients).
// Install `@modelcontextprotocol/sdk` when ready to expose MCP tools.

export interface ExposedMcpTool {
  name: string;
  description: string;
}

export const exposedMcpTools: ExposedMcpTool[] = [
  {
    name: "health_check",
    description: "Check whether the application backend is healthy.",
  },
];
