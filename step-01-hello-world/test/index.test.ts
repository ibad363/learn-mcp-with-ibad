import { exports } from "cloudflare:workers";
import { expect, it } from "vite-plus/test";

async function parseMcpResponse<T>(response: Response): Promise<T> {
	const contentType = response.headers.get("content-type") ?? "";
	if (contentType.includes("application/json")) {
		return (await response.json()) as T;
	}

	const text = await response.text();
	const dataLine = text
		.split(/\r?\n/)
		.find((line) => line.startsWith("data: "));
	if (!dataLine) {
		throw new Error(`Unexpected MCP response: ${text}`);
	}
	return JSON.parse(dataLine.slice("data: ".length)) as T;
}

it("responds to a tools/list request", async () => {
	const response = await exports.default.fetch("https://example.com/mcp", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			accept: "application/json, text/event-stream",
		},
		body: JSON.stringify({
			jsonrpc: "2.0",
			id: 1,
			method: "tools/list",
			params: {},
		}),
	});
	expect(response.status).toBe(200);
	const json = await parseMcpResponse<{ result?: { tools?: { name: string }[] } }>(response);
	const names = json.result?.tools?.map((t) => t.name) ?? [];
	expect(names).toContain("greet");
	expect(names).toContain("get_time");
});

it("handles 20 concurrent greet calls without mixing state", async () => {
	const names = Array.from({ length: 20 }, (_, i) => `User-${i + 1}`);

	const responses = await Promise.all(
		names.map(async (name, i) => {
			const response = await exports.default.fetch("https://example.com/mcp", {
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/json, text/event-stream",
				},
				body: JSON.stringify({
					jsonrpc: "2.0",
					id: i + 1,
					method: "tools/call",
					params: {
						name: "greet",
						arguments: { name },
					},
				}),
			});
			expect(response.status).toBe(200);
			return parseMcpResponse<{
				result?: { content?: { type: string; text?: string }[] };
			}>(response);
		}),
	);

	responses.forEach((json, i) => {
		const text = json.result?.content?.[0]?.text ?? "";
		expect(text).toBe(
			`Hello, ${names[i]}! Welcome to Stockroom's MCP server — great to have you here!`,
		);
	});
});
