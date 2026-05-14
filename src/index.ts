import express from "express";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import * as tools from "./tools/index.js";
import { getVersion } from "./utils.js";

const PORT = parseInt(process.env.PORT ?? "3000", 10);

function createMcpServer(): McpServer {
	const server = new McpServer(
		{
			name: "railway-mcp-server",
			title: "Railway MCP Server",
			version: getVersion(),
		},
		{
			capabilities: { logging: {} },
		},
	);

	Object.values(tools).forEach((tool) => {
		server.registerTool(
			tool.name,
			{
				title: tool.title,
				description: tool.description,
				inputSchema: tool.inputSchema,
			},
			tool.handler,
		);
	});

	return server;
}

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
	res.json({ status: "ok", service: "railway-mcp-remote" });
});

app.post("/mcp", async (req, res) => {
	const server = createMcpServer();
	const transport = new StreamableHTTPServerTransport({
		sessionIdGenerator: undefined, // stateless
	});
	try {
		await server.connect(transport);
		await transport.handleRequest(req, res, req.body);
	} catch (err) {
		console.error("MCP request error:", err);
		if (!res.headersSent) res.status(500).json({ error: "Internal server error" });
	}
});

app.get("/mcp", (_req, res) => {
	res.status(405).json({ error: "Use POST for MCP requests" });
});
app.delete("/mcp", (_req, res) => {
	res.status(405).json({ error: "Method not allowed" });
});

app.listen(PORT, () => {
	console.log(`Railway MCP Remote Server v${getVersion()} running on port ${PORT}`);
	console.log(`MCP endpoint: POST http://localhost:${PORT}/mcp`);
});
