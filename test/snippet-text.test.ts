import { describe, expect, it } from "vitest";
import { getSnippetText } from "../app/lib/utils";

describe("getSnippetText numeric entities", () => {
	it("preserves supplementary characters from decimal and hexadecimal entities", () => {
		expect(getSnippetText("<p>Ready &#128522; &#x1F680; &amp; &#233;</p>")).toBe("Ready 😊 🚀 & é");
	});

	it("preserves invalid numeric references as text", () => {
		expect(getSnippetText("&#0; &#xD800; &#1114112;")).toBe("&#0; &#xD800; &#1114112;");
	});
});
