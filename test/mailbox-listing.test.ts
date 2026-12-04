import { describe, expect, it } from "vitest";
import { listUsableMailboxes, mailboxKey } from "../workers/everyapp/mailbox-settings";

describe("listed mailbox addresses", () => {
	it("preserves .json within a valid mailbox address", async () => {
		const address = "release.json@example.com";
		const key = mailboxKey(address);
		const stored = { ownerId: "user-1", provider: "gmail" };
		const requested: string[] = [];
		const bucket = {
			list: async () => ({ objects: [{ key }] }),
			get: async (requestedKey: string) => {
				requested.push(requestedKey);
				return requestedKey === key ? { json: async () => stored } : null;
			},
		} as unknown as R2Bucket;

		expect(await listUsableMailboxes(bucket, "user-1")).toEqual([
			{ id: address, email: address, settings: stored },
		]);
		expect(requested).toEqual([key]);
	});
});
