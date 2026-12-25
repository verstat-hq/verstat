import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/*
 * The rules of styling of the kit (`packages/ui/docs/ui.md`), which it holds in its own components as it asks a
 * product to: a radius only by its role, such as `rounded-control` or `rounded-pill`, never by its
 * size; a color only by its role, such as `text-on-surface`, never by its value.
 *
 * The components are listed by hand, not found: the list holds those brought to the roles, and
 * grows until it is the whole kit.
 */

/** The source files of the components that keep the rules, from `src`. */
const COMPONENTS = [
	"layout/AppShell/AppShell.tsx",
	"layout/DesktopSidebar/DesktopSidebar.tsx",
	"layout/MobileBottomNav/MobileBottomNav.tsx",
	"layout/MobileSubTabBar/MobileSubTabBar.tsx",
	"layout/MobileTopHeader/MobileTopHeader.tsx",
	"layout/SystemMenuSheet/SystemMenuSheet.tsx",
	"primitives/controls/Input/Input.tsx",
	"primitives/controls/PhoneInput/PhoneInput.tsx",
	"primitives/controls/RangeSlider/RangeSlider.tsx",
	"primitives/controls/Slider/Slider.tsx",
	"primitives/controls/Switch/Switch.tsx",
	"primitives/controls/Textarea/Textarea.tsx",
	"primitives/display/Badge/Badge.tsx",
	"primitives/feedback/BottomSheet/BottomSheet.tsx",
	"primitives/feedback/ErrorBoundary/ErrorBoundary.tsx",
	"primitives/navigation/Tabs/Tabs.tsx",
	"primitives/selectors/ColorPicker/ColorPicker.tsx",
	"primitives/selectors/Radio/Radio.tsx",
	"primitives/selectors/Select/Select.tsx",
];

const sourceDir = fileURLToPath(new URL("../src", import.meta.url));

/**
 * The comments and the string literals of a source, in their order, so that a quote inside a
 * comment opens no string and `//` inside a string opens no comment. Classes live in strings; a
 * comment may name a forbidden class to explain a choice, and code may have a variable `rounded`.
 */
const COMMENT_OR_STRING =
	/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g;

/** A side or a corner of a radius: `rounded-t-lg`, `rounded-tl-lg`, `rounded-s-lg`. */
const SIDE = "(?:-(?:[trblse]|tl|tr|br|bl|ss|se|es|ee))?";

/** The utilities that take a color. */
const COLOR_UTILITY =
	"(?:bg|text|border(?:-[xytrblse])?|outline|ring(?:-offset)?|inset-ring|divide|fill|stroke|shadow|inset-shadow|drop-shadow|from|via|to|decoration|placeholder|caret|accent)";

/** The palette of Tailwind beneath the roles. */
const PALETTE =
	"(?:red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone|mauve|olive|mist|taupe)-\\d{2,3}";

/**
 * What the rules forbid in a class. A radius by its size: `rounded`, `rounded-md`, `rounded-t-lg`,
 * `rounded-full`, `rounded-[6px]`, while `rounded-none` is no size. A color by its value: white or
 * black of Tailwind, `text-white` or `bg-black/50`; its palette, `bg-blue-500`; a hex, `rgb()` or
 * `hsl()` in an arbitrary value, `bg-[#1a73e8]` or `drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]`.
 */
const FORBIDDEN = [
	new RegExp(
		`(?<![\\w-])rounded${SIDE}(?:-(?:xs|sm|md|lg|xl|[2-4]xl|full|\\[[^\\]]*\\]))?(?![\\w-])`,
		"g",
	),
	new RegExp(`(?<![\\w-])${COLOR_UTILITY}-(?:white|black|${PALETTE})(?![\\w-])`, "g"),
	/[\w-]*\[[^\]\s]*(?:#[0-9a-fA-F]{3,8}(?![0-9a-fA-F])|(?:rgba?|hsla?)\()[^\]\s]*\]/g,
];

/** Every forbidden class in the strings of a source, as `<line>: <class>`. */
function violations(source: string): string[] {
	const found: { at: number; text: string }[] = [];
	for (const token of source.matchAll(COMMENT_OR_STRING)) {
		if (token[0].startsWith("/")) continue;
		for (const pattern of FORBIDDEN) {
			for (const match of token[0].matchAll(pattern)) {
				found.push({ at: (token.index ?? 0) + (match.index ?? 0), text: match[0] });
			}
		}
	}
	return found
		.sort((a, b) => a.at - b.at)
		.map(({ at, text }) => `${source.slice(0, at).split("\n").length}: ${text}`);
}

describe("the guard of the roles", () => {
	it("finds a radius by its size and a color by its value in a class", () => {
		const source = [
			'const a = "rounded rounded-md rounded-t-lg rounded-full after:rounded-full rounded-[6px]";',
			"const b = cn('text-white', \"hover:bg-black/50\", `border-x-blue-500 bg-[#fff]`);",
			'const c = "drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] [&::-webkit-slider-thumb]:rounded-full";',
		].join("\n");

		expect(violations(source)).toEqual([
			"1: rounded",
			"1: rounded-md",
			"1: rounded-t-lg",
			"1: rounded-full",
			"1: rounded-full",
			"1: rounded-[6px]",
			"2: text-white",
			"2: bg-black",
			"2: border-x-blue-500",
			"2: bg-[#fff]",
			"3: drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]",
			"3: rounded-full",
		]);
	});

	it("passes the roles, a square corner, comments, code and colors that are data", () => {
		const source = [
			"// rounded-full and text-white in a comment, with the product's quote",
			"/* bg-[#fff] */",
			"const rounded = Math.round(2);",
			'const PALETTE = ["#E53935", "#FDD835"];',
			'const d = "rounded-control rounded-t-pill rounded-none bg-primary/10 text-paper drop-shadow-ink/60 whitespace-nowrap";',
		].join("\n");

		expect(violations(source)).toEqual([]);
	});
});

describe("the components of the kit", () => {
	it.each(COMPONENTS)("%s writes radii and colors only by the roles of the kit", (file) => {
		expect(violations(readFileSync(join(sourceDir, file), "utf8"))).toEqual([]);
	});
});

/**
 * The step `touch` is 44 px under a finger and `100%` under a mouse: a pseudo-element then covers its
 * button exactly, and an element in the flow takes the height of its parent. The cards of a choice
 * grew over the next field that way.
 */
function stretchedByMouse(source: string): string[] {
	return [...source.matchAll(COMMENT_OR_STRING)]
		.map(([text]) => text)
		.filter((text) => !text.startsWith("/"))
		.filter((text) => /(?<![\w:-])(?:min-h|h|size)-touch(?![\w-])/.test(text))
		.filter((text) => !/(?<![\w:-])mouse:(?:min-h|h|size)-/.test(text));
}

describe("the height for a finger", () => {
	it("is noticed in the flow without a size for the mouse, and not on a pseudo-element", () => {
		expect(stretchedByMouse('"flex min-h-touch px-2"')).toHaveLength(1);
		expect(stretchedByMouse('"flex min-h-touch mouse:min-h-8"')).toEqual([]);
		expect(stretchedByMouse('"size-control before:size-touch"')).toEqual([]);
	});

	it("comes with a size for the mouse everywhere in the kit", () => {
		const files = globSync("**/*.{ts,tsx}", { cwd: sourceDir }).filter(
			(file) => !file.includes(".test."),
		);

		expect(files.length).toBeGreaterThan(100);
		expect(
			files.flatMap((file) =>
				stretchedByMouse(readFileSync(join(sourceDir, file), "utf8")).map((text) => [file, text]),
			),
		).toEqual([]);
	});
});
