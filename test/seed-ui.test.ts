import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

const script = fileURLToPath(new URL("../scripts/seed-ui.mjs", import.meta.url));

it.each([
	["mailbox creation fails", 503, 0, 1, 0],
	["the first message in a thread fails", 201, 10, 1, 10],
	["a new mailbox is seeded", 201, 0, 0, 12],
	["an existing mailbox is seeded", 409, 0, 0, 12],
] as const)("%s", async (_name, mailboxStatus, failingDelivery, exitCode, expectedDeliveries) => {
	let deliveries = 0;
	const server = createServer((request, response) => {
		request.resume();
		if (request.url === "/api/v1/mailboxes") {
			response.writeHead(mailboxStatus).end("fixture mailbox status");
		} else if (request.url?.startsWith("/cdn-cgi/local/email?")) {
			deliveries++;
			response.writeHead(deliveries === failingDelivery ? 503 : 200).end("fixture delivery status");
		} else {
			response.writeHead(404).end();
		}
	});
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	try {
		const address = server.address();
		if (!address || typeof address === "string") throw new Error("Expected a loopback port");
		const port = String(address.port);
		const output: string[] = [];
		const child = spawn(process.execPath, [script, port, port, "fixture@example.test"]);
		child.stdout.on("data", (chunk) => output.push(chunk.toString()));
		child.stderr.on("data", (chunk) => output.push(chunk.toString()));
		const status = await new Promise<number | null>((resolve, reject) => {
			child.on("error", reject);
			child.on("close", resolve);
		});
		expect(status).toBe(exitCode);
		expect(deliveries).toBe(expectedDeliveries);
		const transcript = output.join("");
		if (exitCode === 0) {
			expect(transcript).toContain("seeded 12 messages");
		} else {
			expect(transcript).toContain("503");
			expect(transcript).not.toContain("seeded 12 messages");
		}
	} finally {
		await new Promise<void>((resolve) => server.close(() => resolve()));
	}
});
