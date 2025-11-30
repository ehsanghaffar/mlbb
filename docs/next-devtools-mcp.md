# Next DevTools MCP — Project Guide

This document explains how to enable and use the Next.js DevTools MCP server (next-devtools-mcp) with this repository (`mlbb-hub`). It collects the most relevant steps from the official Next.js MCP guide and the `next-devtools-mcp` repository, and shows how the MCP server is already configured for this project.

**Why use it**
- Allows MCP-compatible coding agents to access runtime diagnostics, routes, server actions, and logs for faster, context-aware development.
- Provides development automation tools: Next.js 16 upgrades, Cache Components guidance, and Playwright-based checks.

**File:** `docs/next-devtools-mcp.md`

---

## Quick summary for this repo
- This project already includes an MCP configuration at the repository root: `.mcp.json`.
- The default configuration runs the published `next-devtools-mcp` package via `npx`.

Example (this repo's `.mcp.json`):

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

This configuration instructs your MCP client (or compatible coding agent environment) to run `next-devtools-mcp` automatically.

---

## Quick start (developer)
1. Ensure Node.js (recommended v20.x or newer) and your package manager are installed.
2. Start the Next.js dev server in this repo:

```bash
# from repository root
npm run dev
# or if you prefer pnpm
pnpm dev
```

3. Start the MCP server (if your tooling doesn't auto-run `.mcp.json`). The `.mcp.json` config will usually be picked up by your MCP client, but you can run it manually:

```bash
npx -y next-devtools-mcp@latest
```

4. Use your MCP-compatible coding agent or the provided MCP tools. Example agent prompts:
- `Next Devtools, show me the structure of my routes`
- `Next Devtools, what errors are in my Next.js application?`
- `Next Devtools, show me server actions and where they are defined`

---

## How it works (short)
- Next.js 16+ exposes a built-in MCP endpoint at `/_next/mcp` on the dev server.
- `next-devtools-mcp` discovers running Next.js dev servers, connects to their MCP endpoints, and provides a set of tools that coding agents can call (e.g., `nextjs_index`, `nextjs_call`, `nextjs_docs`, `browser_eval`).
- Agents use `nextjs_index` to discover servers and `nextjs_call` to execute specific tools against a running server.

---

## Tools and capabilities available to agents
- `get_project_metadata` — project path and dev server URL
- `get_errors` — build and runtime errors with source-mapped traces
- `get_page_metadata` — routes, pages, and components contributing to a page
- `get_logs` — path to development log file (contains browser console + server output)
- `get_server_action_by_id` — find Server Action source locations
- `nextjs_docs` — search or fetch Next.js docs via MCP-backed docs index
- `browser_eval` — run Playwright-based checks for page verification
- `upgrade_nextjs_16` & `enable_cache_components` — automation helpers

---

## Repo-specific notes
- The presence of `.mcp.json` at the repo root means many MCP clients will auto-launch `next-devtools-mcp` when the agent starts in this project.
- If you want to use a local clone of `next-devtools-mcp` for development, change the `.mcp.json` entry to point to the local `dist/index.js` (see the upstream README):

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

Replace `/absolute/path/to/next-devtools-mcp` with the path to your local clone.

---

## Troubleshooting
- "No server info found":
  - Ensure the Next.js dev server is running (`npm run dev`).
  - Restart `next-devtools-mcp` if it was started before the dev server.
  - Confirm the dev server is on the expected port (default 3000) and accessible.
- Module not found during `next-devtools-mcp` runs:
  - Clear the `npx` cache and re-run the MCP server.
  - For local development, ensure you built `next-devtools-mcp` (`pnpm build`) and pointed `.mcp.json` correctly.

---

## Privacy & telemetry
By default `next-devtools-mcp` may collect anonymous telemetry to help improve the tool. To opt out locally:

```bash
export NEXT_TELEMETRY_DISABLED=1
# add to ~/.zshrc or ~/.bashrc to make it permanent
```

You can also remove local telemetry data at `~/.next-devtools-mcp/`.

---

## Useful links
- Next.js MCP guide: https://nextjs.org/docs/app/guides/mcp
- next-devtools-mcp repo: https://github.com/vercel/next-devtools-mcp
- npm package: https://www.npmjs.com/package/next-devtools-mcp

---

## Next steps (optional)
- Commit this file to the repo (`docs/next-devtools-mcp.md`).
- If you want I can open a small PR with the new doc and/or commit & push it for you.

---

If you'd like, I can now commit and push this file to the `main` branch, or open a pull request instead. Which would you prefer?