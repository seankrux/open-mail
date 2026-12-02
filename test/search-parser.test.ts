// label: in the client's Gmail-style search parser (app/lib/search-parser.ts).
import { describe, expect, it } from "vitest";
import { parseSearchQuery } from "../app/lib/search-parser";

describe("parseSearchQuery: label:", () => {
	it("reads an unquoted name, slashes included", () => {
		expect(parseSearchQuery("label:Work invoice")).toEqual({ query: "invoice", label: "Work" });
		expect(parseSearchQuery("label:Work/Urgent")).toEqual({ query: "", label: "Work/Urgent" });
	});

	it("reads a quoted name with spaces and slashes", () => {
		expect(parseSearchQuery('from:alice label:"Work/Reports" order 1042')).toEqual({
			query: "order 1042",
			from: "alice",
			label: "Work/Reports",
		});
	});

	it("is case-insensitive in the operator and ignores an empty name", () => {
		expect(parseSearchQuery("LABEL:Work").label).toBe("Work");
		expect(parseSearchQuery('label:"" hello')).toEqual({ query: "hello" });
	});
});

describe("parseSearchQuery: operator spans", () => {
	it("keeps literal text that contains the same spelling as an operator", () => {
		expect(parseSearchQuery("mailto:alex@example.test to:alex@example.test")).toEqual({
			query: "mailto:alex@example.test",
			to: "alex@example.test",
		});
	});

	it("keeps an embedded quoted filter spelling as free text", () => {
		expect(parseSearchQuery('archive xsubject:"Quarterly report" subject:"Quarterly report" latest')).toEqual({
			query: 'archive xsubject:"Quarterly report" latest',
			subject: "Quarterly report",
		});
	});

	it("removes each repeated operator and keeps the last filter value", () => {
		expect(parseSearchQuery("mailto:alex@example.test to:alex@example.test note to:taylor@example.test")).toEqual({
			query: "mailto:alex@example.test note",
			to: "taylor@example.test",
		});
	});

	it("keeps existing filter extraction and free-text whitespace cleanup", () => {
		expect(parseSearchQuery('  from:alex  unread   message   to:"Taylor A" label:"Work queue" is:READ ')).toEqual({
			query: "unread message",
			from: "alex",
			to: "Taylor A",
			label: "Work queue",
			is_read: true,
		});
	});
});
