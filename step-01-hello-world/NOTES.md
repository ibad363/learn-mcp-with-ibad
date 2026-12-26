# Step 01 notes: Hello World: A Minimal Remote MCP Server on Cloudflare

Live server: https://learn-mcp-step-01.ibad363.workers.dev/mcp
Route: On my own
Hours: in class ___ · at home ___ · total ___

## What I built and how to run it

A stateless remote MCP server on Cloudflare Workers (`learn-mcp-step-01`) exposing `/mcp` over Streamable HTTP using `createMcpHandler` (`agents/mcp/server`) and `@modelcontextprotocol/server` (SDK v2). A module-level handler calls a per-request factory that creates a fresh `McpServer` and registers two Zod-validated tools:

- `greet`: requires a `name` string (`1..100` chars) and returns a friendly Stockroom welcome greeting.
- `get_time`: accepts an optional IANA `timezone` (defaults to `UTC`) and returns the formatted current date and time, or an `isError: true` message for unknown timezones.

Commands (run inside `step-01-hello-world/`):

- **Local dev:** `npm run dev` (serves `/mcp` locally via `cf dev`; inspect with `npx @modelcontextprotocol/inspector`)
- **Typecheck:** `npm run typecheck` (`cf workers types && tsc`)
- **Tests:** `npm test` (`vitest run` using `@cloudflare/vitest-plugin` — tests `tools/list` and 20 concurrent `greet` calls)
- **Deploy:** `npx cf auth login` then `npm run deploy` (`cf deploy`)

## My decisions

- Exported `{ fetch(request, env, ctx) { return handler(request, env, ctx); } }` from `src/index.ts` instead of exporting `handler` directly so `@cloudflare/vitest-plugin` and the Workers runtime treat it as a standard module Worker entrypoint.
- Updated `test/index.test.ts` to send `Accept: application/json, text/event-stream` and parse both JSON and SSE (`text/event-stream`) responses, and added a 20-request concurrency test for `greet` to verify statelessness.
- Customized `greet` to return a warmer Stockroom welcome greeting and redeployed.

## Practice

Practice: 1 B, 2 D, 3 A, 4 A, 5 A, 6 C, 7 B, 8 C, 9 B, 10 C, 11 D, 12 C, 13 B, 14 A, 15 A

## Reflection

- What I learned: I learned how to build a simple remote MCP server on Cloudflare Workers, test it locally with the MCP Inspector, and connect it to both Claude and ChatGPT.
- What was hard, and how I got past it: Understanding the new setup flow, Cloudflare permissions, and test errors was confusing at first, so I went step by step and tested each part until it worked.
- What I will learn next on my own: I will go through the Step 01 practice questions and start Step 02 to learn how to design better MCP tools.
