// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { detectEnvironmentState, EnvironmentContext } from "../../../environment/index.js";
import { uiLocales } from "../../../locales/index.js";
import type { RowGroup } from "../virtual/types.js";
import { TABLE_DENSITY } from "./density.js";
import { Table } from "./Table.js";
import type { TableColumn, TableDensity } from "./types.js";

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

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

/** An area of some height: happy-dom gives none, and then no row is drawn. */
function giveHeight(): void {
	vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(400);
	vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(400);
}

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

describe("Table — the cells of a row", () => {
	it("stand in one line of the grid, with the last column pinned too", () => {
		giveHeight();
		render(
			<Table
				rows={[{ id: "r0", name: "Row 0" }]}
				rowKey="id"
				columns={[...columns, { key: "id", header: "Id", width: 72, pinned: "end" }]}
			/>,
		);

		const drawn = screen.getAllByRole("row");
		expect(drawn).toHaveLength(2);
		for (const row of drawn) {
			// The filler before the pinned column comes last in the markup, and has to stay in the line.
			const cells = Array.from(row.children) as HTMLElement[];
			expect(cells).toHaveLength(3);
			expect(cells.map((cell) => cell.style.gridRowStart)).toEqual(["1", "1", "1"]);
		}
	});
});

describe("Table — a click on a row", () => {
	it("isn't the end of selecting its text, and is a click on the text selected before", () => {
		giveHeight();
		const onRowClick = vi.fn();
		render(
			<Table
				rows={[{ id: "r0", name: "Row 0" }]}
				rowKey="id"
				columns={columns}
				onRowClick={onRowClick}
			/>,
		);
		const text = screen.getByText("Row 0");

		fireEvent.pointerDown(text);
		document.getSelection()?.selectAllChildren(text);
		fireEvent.click(text);
		expect(onRowClick).not.toHaveBeenCalled();

		fireEvent.pointerDown(text);
		fireEvent.click(text);
		expect(onRowClick).toHaveBeenCalledOnce();
		document.getSelection()?.removeAllRanges();
	});

	it("isn't a press on a button, a link or a field in its cell", () => {
		giveHeight();
		const onRowClick = vi.fn();
		const onDelete = vi.fn();
		render(
			<Table
				rows={[{ id: "r0", name: "Row 0" }]}
				rowKey="id"
				columns={[
					...columns,
					{
						key: "actions",
						header: "",
						width: 200,
						render: () => (
							<>
								<button type="button" onClick={onDelete}>
									<span>Delete</span>
								</button>
								<a href="#passport">Passport</a>
								<input type="checkbox" aria-label="Choose" />
							</>
						),
					},
				]}
				onRowClick={onRowClick}
			/>,
		);

		fireEvent.click(screen.getByText("Delete"));
		fireEvent.click(screen.getByRole("link"));
		fireEvent.click(screen.getByRole("checkbox"));
		expect(onDelete).toHaveBeenCalledOnce();
		expect(onRowClick).not.toHaveBeenCalled();

		fireEvent.click(screen.getByText("Row 0"));
		expect(onRowClick).toHaveBeenCalledOnce();
	});

	it("isn't a press on a button in the header of a group, which folds the group", () => {
		giveHeight();
		const onGroupToggle = vi.fn();
		const { rows, groups } = grouped(1);
		render(
			<Table
				rows={rows}
				rowKey="id"
				columns={columns}
				groups={groups}
				renderGroupHeader={(group) => (
					<>
						<span>{group.header}</span>
						<button type="button">Add</button>
					</>
				)}
				onGroupToggle={onGroupToggle}
			/>,
		);

		fireEvent.click(screen.getAllByText("Add")[0]!);
		expect(onGroupToggle).not.toHaveBeenCalled();
		fireEvent.click(screen.getAllByText("Group 0")[0]!);
		expect(onGroupToggle).toHaveBeenCalledOnce();
	});

	it("isn't the end of a selection that began in another row", () => {
		giveHeight();
		const onRowClick = vi.fn();
		render(
			<Table
				rows={[
					{ id: "r0", name: "Row 0" },
					{ id: "r1", name: "Row 1" },
				]}
				rowKey="id"
				columns={columns}
				onRowClick={onRowClick}
			/>,
		);
		const from = screen.getByText("Row 0");
		const to = screen.getByText("Row 1");

		// As Shift and a click do: the selection is carried on to the row that is clicked.
		fireEvent.pointerDown(to);
		document.getSelection()?.setBaseAndExtent(from, 0, to, 1);
		fireEvent.click(to);
		expect(onRowClick).not.toHaveBeenCalled();
		document.getSelection()?.removeAllRanges();
	});
});

describe("Table — the density", () => {
	const heights = (type: "desktop" | "tablet", density?: TableDensity) => {
		giveHeight();
		const state = detectEnvironmentState();
		const { container } = render(
			<EnvironmentContext.Provider
				value={{ ...state, device: { ...state.device, type }, layoutMode: "desktop" }}
			>
				<Table
					rows={[
						{ id: "a", name: "A" },
						{ id: "b", name: "B" },
					]}
					rowKey="id"
					columns={columns}
					density={density}
				/>
			</EnvironmentContext.Provider>,
		);
		const table = container.querySelector<HTMLElement>('[style*="--vt-head"]');
		return table?.style.getPropertyValue("--vt-head");
	};
	const header = (density: TableDensity) => `${TABLE_DENSITY[density].header}px`;

	it("goes by the hand: compact under a mouse, standard under a finger", () => {
		expect(heights("desktop")).toBe(header("compact"));
		cleanup();
		expect(heights("tablet")).toBe(header("standard"));
	});

	it("is the product's where the product gives one", () => {
		expect(heights("desktop", "standard")).toBe(header("standard"));
	});
});

describe("Table — the totals over a covered bottom", () => {
	// The rows showed again in the space under their totals, behind a toolbar that lies there.
	it("the ground of the row of totals goes down to the edge, and the totals stand above what covers it", () => {
		giveHeight();
		render(
			<Table
				rows={[{ id: "r0", name: "Row 0" }]}
				rowKey="id"
				columns={columns}
				density="compact"
				totals={{ name: "One" }}
				insets={{ bottom: 72 }}
			/>,
		);

		const totals = screen.getAllByRole("row").at(-1) as HTMLElement;
		const own = TABLE_DENSITY.compact.totals;
		expect(totals.textContent).toBe("One");
		expect(totals.style.bottom).toBe("0px");
		expect(totals.style.height).toBe(`${own + 72}px`);
		expect((totals.firstElementChild as HTMLElement).style.height).toBe(`${own + 72}px`);
		expect(totals.style.gridTemplateRows).toBe(`${own}px`);

		// The space is not kept twice, before the totals and under them: the one row takes its own 36 px.
		expect((totals.previousElementSibling as HTMLElement).style.height).toBe("36px");
	});
});
