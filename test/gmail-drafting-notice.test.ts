import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DraftingNotice } from "~/components/gmail/DraftingStatus";

const fixture = vi.hoisted(() => ({ now: 43_000, queued: true }));

vi.mock("~/hooks/useNow", () => ({ useNow: () => fixture.now }));
vi.mock("~/queries/gmail", () => ({
	useIsGmailMailbox: () => true,
	useDraftJobs: () => ({
		data: fixture.queued
			? [{ emailId: "fixture-email", state: "queued", queuedAt: 1_000, estimateMs: 70_000 }]
			: [],
	}),
}));

function renderNotice() {
	return renderToStaticMarkup(
		createElement(DraftingNotice, { mailboxId: "fixture@example.invalid", emailId: "fixture-email" }),
	);
}

function liveStatus(html: string) {
	return html.match(/<span[^>]* role="status"[^>]*>([^<]*)<\/span>/)?.[1];
}

describe("the drafting notice live status", () => {
	beforeEach(() => {
		fixture.now = 43_000;
		fixture.queued = true;
	});

	it("keeps the live text stable while the visible timer ticks", () => {
		const first = renderNotice();
		expect(first).toContain("0:42");
		expect(first).toContain("~1:10");
		expect(liveStatus(first)).toBe("Drafting reply…");

		fixture.now += 1_000;
		const next = renderNotice();
		expect(next).toContain("0:43");
		expect(liveStatus(next)).toBe(liveStatus(first));
	});

	it("mounts the empty status before a job starts", () => {
		fixture.queued = false;
		const html = renderNotice();

		expect(liveStatus(html)).toBe("");
		expect(html).not.toContain("Drafting reply…");
	});
});
