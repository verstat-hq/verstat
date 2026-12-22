// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { uiLocales } from "../../../locales/index.js";
import type { RowGroup } from "../virtual/types.js";
import { Table } from "./Table.js";
import type { TableColumn } from "./types.js";

interface Row {
	id: string;
	name: string;
}

const columns: TableColumn<Row>[] = [{ key: "name", header: "Name", width: 200 }];

beforeEach(() => {
	setupI18n({
		supportedLngs: [AppLanguage.Uk, AppLanguage.En],
		defaultLng: AppLanguage.En,
		fallbackLng: AppLanguage.Uk,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
});

afterEach(cleanup);

/** `count` groups of one level, with four rows in each. */
function grouped(count: number): { rows: Row[]; groups: RowGroup<string>[] } {
	return {
		rows: Array.from({ length: count * 4 }, (_, i) => ({ id: `r${i}`, name: `Row ${i}` })),
		groups: Array.from({ length: count }, (_, i) => ({
			key: `g${i}`,
			depth: 0,
			start: i * 4,
			count: 4,
			header: `Group ${i}`,
		})),
	};
}

function GroupedTable({ rows, groups }: { rows: Row[]; groups: RowGroup<string>[] }) {
	return (
		<Table
			rows={rows}
			rowKey="id"
			columns={columns}
			groups={groups}
			renderGroupHeader={(group) => group.header}
		/>
	);
}

/** The headers in the sticky stack: their copies, hidden from a screen reader. */
function stickyHeaders(container: HTMLElement): string[] {
	return Array.from(
		container.querySelectorAll('[aria-hidden="true"].sticky'),
		(header) => header.textContent ?? "",
	);
}

describe("Table — the sticky stack of groups", () => {
	it("scrolled into the last of many groups, takes a render with fewer groups", () => {
		const { container, rerender } = render(<GroupedTable {...grouped(10)} />);
		const scroller = screen.getByRole("treegrid");

		// Past the end: the first item under the header is a row of the last group.
		scroller.scrollTop = 10_000;
		fireEvent.scroll(scroller);
		expect(stickyHeaders(container)).toEqual(["Group 9"]);

		rerender(<GroupedTable {...grouped(2)} />);

		expect(stickyHeaders(container)).toEqual(["Group 1"]);
	});
});
