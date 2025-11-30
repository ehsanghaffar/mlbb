**Next-DevTools MCP**

- **Purpose:**: Short guide for enabling and using the Next.js DevTools Model Context Protocol (MCP) server (`next-devtools-mcp`) in this repository.
- **Location:**: `docs/next-devtools-mcp.md`
- **Upstream references:**: https://nextjs.org/docs/app/guides/mcp and https://github.com/vercel/next-devtools-mcp

**Overview:**

`next-devtools-mcp` is a lightweight MCP server that bridges coding agents (MCP clients) to a Next.js development server. It enables agents to query runtime diagnostics, routes, build/runtime errors, server actions, and to run higher-level automation helpers (e.g., migration codemods and Playwright-based browser checks).

This document summarizes how to enable and use the MCP server locally and includes a short list of recent repository commits to help context-aware agents reference recent changes.

**Quick Start**

- Requirements: Next.js 16+ is recommended for full runtime features. Node.js v20.x or later is recommended for `next-devtools-mcp` development.
- Add the MCP server to your MCP client configuration (example below) so agents can start it automatically.

Example `.mcp.json` config (root of repo):

```json
{
  "mcpServers": {
    "next-devtools": {
      "command": "npx",
      "args": ["-y", "next-devtools-mcp@latest"]
    }
  }
}
```

How to use:
- Start your Next.js dev server (for this repo):

```bash
npm run dev
```

- Ensure your MCP client is configured to start `next-devtools-mcp` (see `.mcp.json` example). Once both the dev server and MCP server are running, coding agents can discover the Next.js server and use the available tools.

**Primary MCP tools provided**

- `init` — Initialize Next.js DevTools MCP context for agents (recommended to call at the start of a session).
- `nextjs_docs` — Search or fetch official Next.js docs programmatically.
- `nextjs_index` — Discover running Next.js dev servers and available runtime tools.
- `nextjs_call` — Execute a specific runtime tool against a given server (port + tool name).
- `get_errors` — Retrieve build/runtime/type errors currently visible in dev server.
- `get_logs` — Get the path to development logs (terminal/browser console output).
- `get_page_metadata` — Query metadata about pages and routes.
- `get_server_action_by_id` — Locate Server Actions by ID.
- `browser_eval` — Run Playwright-based browser checks and capture console messages/screenshots.
- `upgrade_nextjs_16` — Assist migrating older Next.js apps to Next.js 16 with codemods.
- `enable_cache_components` — Helpers for enabling & configuring Cache Components.

Refer to upstream docs for full details and examples: https://nextjs.org/docs/app/guides/mcp and https://github.com/vercel/next-devtools-mcp

**Privacy & Telemetry (notes)**

- `next-devtools-mcp` collects anonymous telemetry about tool usage and errors. It does not collect your project file contents, secrets, or API keys.
- To opt-out locally set the environment variable: `export NEXT_TELEMETRY_DISABLED=1`.

**Troubleshooting**

- If the MCP server does not connect:
  - Verify the Next.js dev server is running (`npm run dev`).
  - Restart the dev server after adding MCP config.
  - For Next.js <16, use `upgrade_nextjs_16` tool or follow the Next.js upgrade docs.
- If you see module-not-found errors for the MCP server, clear the npx cache and restart the MCP client so it re-installs a fresh copy of `next-devtools-mcp`.

**Local development of `next-devtools-mcp`**

1. Clone `vercel/next-devtools-mcp` locally.
2. `pnpm install && pnpm build`
3. Configure your MCP client to use the local server binary, for example:

```json
{
  "mcpServers": {
    "next-devtools": {
      "command": "node",
      "args": ["/absolute/path/to/next-devtools-mcp/dist/index.js"]
    }
  }
}
```

**Examples of agent prompts**

- "Next Devtools, what errors are in my Next.js application?"
- "Next Devtools, show me the structure of my routes"
- "Next Devtools, what's in the development server logs?"

**Recent commits (most recent 5)**

- [837f6a2] chore: commit staged changes (assistant) — 2025-11-30 — https://github.com/ehsanghaffar/mlbb-hub/commit/837f6a286c459c84779232c7a9c0ef0d99b69a21
- [70ce1ea] Update metadata and remove unused components — 2025-11-28 — https://github.com/ehsanghaffar/mlbb-hub/commit/70ce1eac44245a51b0f6359af9fbd3088d6bbbcc
- [500f760] Update hero section titles and add navigation button — 2025-11-28 — https://github.com/ehsanghaffar/mlbb-hub/commit/500f76099306f0427ca1f53e3566a030c5988e81
- [703231f] Add heroes layout and update styles and components — 2025-11-28 — https://github.com/ehsanghaffar/mlbb-hub/commit/703231fa6b7aba67ad0d3433e6088b4ad263fd80
- [fec94a7] Remove hero API routes and related logic — 2025-11-28 — https://github.com/ehsanghaffar/mlbb-hub/commit/fec94a7502bbaba56844f0450b05f9e15696ef9f

**Links & references**

- Next.js MCP guide: https://nextjs.org/docs/app/guides/mcp
- Next DevTools MCP repo: https://github.com/vercel/next-devtools-mcp
- Package: https://www.npmjs.com/package/next-devtools-mcp

---

If you want, I can:

- Add the `.mcp.json` sample to this repository (create file at repo root).
- Auto-start `next-devtools-mcp` in your developer environment (instructions or helper script).
- Commit and push this file now.
