// App-level MCP client template (connects your app to external MCP servers).
// Install `@modelcontextprotocol/sdk` when ready to connect live servers.

export interface McpServerConnection {
  name: string;
  url: string;
}

export async function connectMcpServer(config: McpServerConnection): Promise<void> {
  void config;
  throw new Error("MCP client not configured yet. Install @modelcontextprotocol/sdk to enable.");
}
