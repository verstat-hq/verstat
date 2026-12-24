// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { uiLocales } from "../../../locales/index.js";
import type { RowGroup } from "../virtual/types.js";
import { TABLE_DENSITY } from "./density.js";
import { Table } from "./Table.js";
import type { TableColumn } from "./types.js";

/**
 * The sticky headers of groups while the next group comes: happy-dom has no layout, so the tests
 * count where a browser puts a sticky copy — at its `top`, but within the section it is in — and
 * what is painted over what. The same way of the list is in
 * `VirtualList/scroll-modes.test.tsx`: the core is one.
 *
 * Written after a defect: the header of the next group of the upper level went under the stuck
 * header of the second level, then under the header of the table, and stuck only when it was gone
 * whole.
 */

interface Row {
	id: string;
	name: string;
}

const WINDOW = 600;
const CHIPS = 48;
const { header: HEAD, groupHeader: LABEL, groupTotals: TOTALS } = TABLE_DENSITY.standard;
/** A row of one line of text in the standard density. */
const ROW = TABLE_DENSITY.standard.lineHeight + 2 * TABLE_DENSITY.standard.paddingY;

const columns: TableColumn<Row>[] = [{ key: "name", header: "Name", width: 200 }];

const table = () => screen.getByRole("treegrid");

beforeEach(() => {
	setupI18n({
		supportedLngs: [AppLanguage.En],
		defaultLng: AppLanguage.En,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
	vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(() => WINDOW);
	vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockImplementation(() => WINDOW);
	vi.spyOn(Element.prototype, "scrollHeight", "get").mockImplementation(() => 1_000_000);
	vi.spyOn(Element.prototype, "scrollTo").mockImplementation(function (
		this: Element,
		to: ScrollToOptions,
	) {
		this.scrollTop = Math.max(to.top ?? 0, 0);
		fireEvent.scroll(this);
	} as typeof Element.prototype.scrollTo);
});

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

/** Ten groups with two groups of five rows in each. */
function twoLevels(): { rows: Row[]; groups: RowGroup<string>[] } {
	const groups: RowGroup<string>[] = [];
	for (let i = 0; i < 10; i++) {
		groups.push({ key: `g${i}`, depth: 0, start: i * 10, count: 10, header: `Group ${i}` });
		for (const half of [0, 1]) {
			groups.push({
				key: `g${i}.${half}`,
				depth: 1,
				start: i * 10 + half * 5,
				count: 5,
				header: `Group ${i}.${half}`,
			});
		}
	}
	return {
		rows: Array.from({ length: 100 }, (_, i) => ({ id: `r${i}`, name: `Row ${i}` })),
		groups,
	};
}

function GroupedTable({ withTotals = false }: { withTotals?: boolean }) {
	return (
		<Table
			{...twoLevels()}
			rowKey="id"
			columns={columns}
			insets={{ top: CHIPS }}
			renderGroupHeader={(group) => group.header}
			groupTotals={withTotals ? () => ({ name: "42" }) : undefined}
		/>
	);
}

function scrollTo(top: number): void {
	table().scrollTop = top;
	fireEvent.scroll(table());
}

const isCopy = (row: HTMLElement) => row.getAttribute("aria-hidden") === "true";

/** The rows of headers, the copies too, by the text of the label. */
function headers(): HTMLElement[] {
	const rows = table().querySelectorAll<HTMLElement>('[role="rowgroup"] [role="row"]');
	return Array.from(rows).filter((row) => row.textContent?.startsWith("Group"));
}

/** How much of the header is seen under the header of the table, px. */
function seenOf(label: string, height: number): number {
	const line = CHIPS + HEAD;
	const placed = headers().map((row) => {
		const text = row.textContent?.replace(/42$/, "");
		const top = Number.parseFloat(row.style.top);
		if (!isCopy(row)) return { text, copy: false, from: top - table().scrollTop };
		const section = row.parentElement as HTMLElement;
		const start = Number.parseFloat(section.style.top) - table().scrollTop;
		const end = start + Number.parseFloat(section.style.height);
		return { text, copy: true, from: Math.min(Math.max(top - line, start), end - height) };
	});
	let most = 0;
	placed.forEach((header, order) => {
		if (header.text !== label) return;
		const above = placed.filter((other, i) => other.copy && (!header.copy || i > order));
		let seen = 0;
		for (let y = Math.max(header.from, 0); y < header.from + height; y++) {
			if (!above.some((other) => other.from <= y && other.from + height > y)) seen++;
		}
		most = Math.max(most, seen);
	});
	return most;
}

describe("Table — the sticky headers of groups while the next group comes", () => {
	it.each([
		["with a header of one floor", false, LABEL],
		["with a header of two floors, the totals in the second", true, LABEL + TOTALS],
	])("%s, the next one is seen whole all its way up, and stays", (_, withTotals, height) => {
		render(<GroupedTable withTotals={withTotals} />);
		// The header of the second group of the upper level: after three headers and ten rows.
		const start = 3 * height + 10 * ROW;

		for (let left = 200; left >= -200; left--) {
			scrollTo(start - left);
			expect([left, seenOf("Group 1", height)]).toEqual([left, height]);
			expect([left, seenOf("Group 1.0", height)]).toEqual([left, height]);
		}
	});

	it("the focus goes to the header itself, not to its sticky copy", () => {
		render(<GroupedTable />);
		// The first row of the first group stands right under the stack of its two headers.
		scrollTo(20);
		expect(headers().filter(isCopy).length).toBe(2);
		const row = screen.getByText("Row 0").closest<HTMLElement>('[role="row"]')!;
		row.focus();
		// A browser reports the scroll at the next frame: the stack is still the one before it.
		vi.mocked(Element.prototype.scrollTo).mockImplementation(function (
			this: Element,
			to: ScrollToOptions,
		) {
			this.scrollTop = to.top ?? 0;
		} as typeof Element.prototype.scrollTo);

		fireEvent.keyDown(row, { key: "ArrowUp" });

		const focused = document.activeElement as HTMLElement;
		expect(focused.textContent).toBe("Group 0.0");
		expect(isCopy(focused)).toBe(false);
	});
});
