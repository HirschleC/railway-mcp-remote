# railway-mcp-remote

Remote MCP server that wraps the [official Railway MCP server](https://github.com/railwayapp/railway-mcp-server) with an HTTP/Streamable-HTTP transport so it can run as a Railway-hosted web service.

## How it works

The original Railway MCP server uses stdio transport (local-only). This wrapper:

1. Bundles all Railway MCP tools unchanged
2. Exposes them via `POST /mcp` (Streamable HTTP – the MCP spec for stateless remote servers)
3. Authenticates the Railway CLI via `RAILWAY_TOKEN` environment variable

## Prerequisites

- [Railway account](https://railway.com) with a project to deploy into
- A Railway API token (generate at [railway.com/account/tokens](https://railway.com/account/tokens))

## Deploy to Railway

### 1. Push this repo to GitHub

```bash
git remote add origin https://github.com/<you>/railway-mcp-remote.git
git push -u origin main
```

### 2. Create a new Railway service

In the Railway dashboard: **New Project → Deploy from GitHub repo** → select `railway-mcp-remote`.

### 3. Set environment variable

In the service settings → **Variables**:

```
RAILWAY_TOKEN=<your-railway-api-token>
```

### 4. Generate a public domain

In the service settings → **Networking** → **Generate Domain**.

The MCP endpoint will be:

```
https://<your-service>.up.railway.app/mcp
```

## Add to Claude Desktop

In `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "railway": {
      "type": "http",
      "url": "https://<your-service>.up.railway.app/mcp"
    }
  }
}
```

## Local development

```bash
npm install
npm install -g @railway/cli
railway login           # authenticate locally
npm run dev             # starts on http://localhost:3000
```

Test the health endpoint:

```bash
curl http://localhost:3000/health
```

## Environment variables

| Variable        | Required | Description                                 |
| --------------- | -------- | ------------------------------------------- |
| `RAILWAY_TOKEN` | Yes      | Railway API token for CLI authentication    |
| `PORT`          | No       | HTTP port (default: `3000`)                 |

## Available tools

All tools from the official Railway MCP server are included:

- `check-railway-status` – verify CLI installation and auth
- `list-projects` – list all Railway projects
- `create-project-and-link` – create and link a project
- `list-services` – list services in linked project
- `list-deployments` – list deployments (requires CLI ≥ 4.10.0)
- `deploy` – upload and deploy from a workspace path
- `deploy-template` – search and deploy Railway templates
- `get-logs` – fetch build or deployment logs
- `generate-domain` – generate a public domain for a service
- `link-environment` – link to a specific environment
- `link-service` – link to a specific service
- `list-variables` – show environment variables
- `set-variables` – set environment variables
- `create-environment` – create a new environment

## License

MIT – based on the [Railway MCP server](https://github.com/railwayapp/railway-mcp-server) (MIT).
