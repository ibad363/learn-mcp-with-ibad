import { createMcpHandler } from "agents/mcp/server";
import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

const handler = createMcpHandler(
	(_ctx) => {
		const server = new McpServer({
			name: "learn-mcp-step-01",
			version: "0.1.0",
		});

		server.registerTool(
			"greet",
			{
				description:
					"Return a friendly greeting for a person by name. Use when the user asks to be greeted or to greet someone.",
				inputSchema: z.object({
					name: z.string().min(1).max(100).describe("The name of the person to greet."),
				}),
				annotations: {
					readOnlyHint: true,
					idempotentHint: true,
					openWorldHint: false,
				},
			},
			async ({ name }) => {
				return {
					content: [
						{
							type: "text",
							text: `Hello, ${name}! Welcome to Stockroom's MCP server — great to have you here!`,
						},
					],
				};
			},
		);

		server.registerTool(
			"get_time",
			{
				description:
					"Return the current date and time. Optionally pass an IANA timezone (e.g. 'America/New_York', 'Asia/Karachi', 'UTC') to format the result in that zone; defaults to UTC.",
				inputSchema: z.object({
					timezone: z
						.string()
						.optional()
						.describe("IANA timezone identifier. Defaults to UTC when omitted."),
				}),
				annotations: {
					readOnlyHint: true,
					idempotentHint: true,
					openWorldHint: false,
				},
			},
			async ({ timezone }) => {
				const zone = timezone ?? "UTC";
				let formatted: string;
				try {
					formatted = new Intl.DateTimeFormat("en-US", {
						timeZone: zone,
						dateStyle: "full",
						timeStyle: "long",
					}).format(new Date());
				} catch {
					return {
						isError: true,
						content: [{ type: "text", text: `Unknown timezone: ${zone}` }],
					};
				}
				return {
					content: [{ type: "text", text: `It is ${formatted} in ${zone}.` }],
				};
			},
		);

		return server;
	},
	{ legacy: "stateless" },
);

export default {
	async fetch(request: Request, env: unknown, ctx: ExecutionContext): Promise<Response> {
		return handler(request, env, ctx);
	},
};