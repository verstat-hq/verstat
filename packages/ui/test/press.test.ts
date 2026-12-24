import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/*
 * Everything that is pressed in the kit answers by one mechanism, `pressable()` of `src/press/`
 * (`packages/ui/docs/press.md`): each `<button>` of the sources takes it, and no component draws a
 * pressed state of its own.
 *
 * A pressed element that is no `<button>`, such as a label or a row of the table, isn't found here:
 * its component answers for it.
 */

const sourceDir = fileURLToPath(new URL("../src", import.meta.url));
const sources = globSync("**/*.tsx", { cwd: sourceDir })
	.filter((file) => !file.endsWith(".test.tsx"))
	.sort();

/**
 * The buttons that don't answer: the fields that open a panel, which answer by their focus and by
 * the panel, and the button over a clickable card, whose press the card answers. Each by the file and
 * a part of its opening tag.
 */
const SILENT: Record<string, readonly string[]> = {
	"primitives/display/Card/Card.tsx": ["COVER_ATTRIBUTE"],
	"primitives/selectors/ColorPicker/ColorPicker.tsx": ["{...triggerProps}"],
	"primitives/selectors/Select/Select.tsx": ["{...triggerProps}"],
};

/** The opening tags of the buttons of a source, as `<line>: <tag>`, comments left out. */
function buttonsOf(source: string): string[] {
	const code = source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (comment) =>
		comment.replace(/[^\n]/g, " "),
	);
	return [...code.matchAll(/<button\b/g)].map((match) => {
		let depth = 0;
		let end = match.index;
		// The tag ends at the first `>` outside of the braces of its attributes, past the arrows in them.
		for (; end < code.length; end++) {
			if (code[end] === "{") depth++;
			else if (code[end] === "}") depth--;
			else if (code[end] === ">" && depth === 0) break;
		}
		const line = code.slice(0, match.index).split("\n").length;
		return `${line}: ${code.slice(match.index, end + 1)}`;
	});
}

describe("the answer to a press", () => {
	it("finds the sources", () => {
		expect(sources.length).toBeGreaterThan(50);
	});

	it.each(sources)("%s", (file) => {
		const source = readFileSync(join(sourceDir, file), "utf8");
		const silent = SILENT[file] ?? [];

		const unanswered = buttonsOf(source).filter(
			(tag) => !tag.includes("pressable(") && !silent.some((part) => tag.includes(part)),
		);
		expect(unanswered, "a <button> without {...pressable(kind)}").toEqual([]);

		// The hand that drags isn't an answer to a press, but the pointer itself.
		const own = source.match(/(?<![\w-])active:(?!cursor-)[\w-]+/g) ?? [];
		expect(own, "a pressed state of the component's own").toEqual([]);
	});
});
