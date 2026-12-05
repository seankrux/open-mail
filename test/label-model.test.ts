import { describe, expect, it } from "vitest";
import { normalizeLabelName } from "../workers/everyapp/label-model";

describe("normalizeLabelName", () => {
	it("rejects a name with no visible characters", () => {
		expect(normalizeLabelName(" \u200B\u200D\uFE0F ")).toBeNull();
	});

	it("preserves the visible name and its emoji joiner", () => {
		expect(normalizeLabelName("  Design   👩‍💻  ")).toBe("Design 👩‍💻");
	});
});
