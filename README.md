# context-sync-mcp

Zero-dependency, local-first **stdio MCP server & CLI** for syncing live working memory, active branch state, tasks, and architecture decisions across **Cursor, Claude Code, and Pi** (`sig-03`).

## Quickstart

```bash
npm install -g context-sync-mcp
context-sync-mcp set "Migrating auth to JWT"
context-sync-mcp get
```

### Cursor / Claude Code (`mcp.json`)

```json
{
  "mcpServers": {
    "context-sync": {
      "command": "npx",
      "args": ["-y", "context-sync-mcp", "serve"]
    }
  }
}
```

## MCP Tools

- `get_live_context` — read shared branch, summary, tasks, and decisions with `state_sha256` proof.
- `set_live_context` — update shared branch, summary, or active tasks.
- `record_decision` — append an architecture or workflow decision.
