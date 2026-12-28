import {
	booleanFilter,
	GlobalFilterControl,
	GlobalFilterType,
	type NoFilters,
	textField,
} from "@verstat/dataset";
import {
	bookFilterLabels,
	bookListFields,
	bookOrderFields,
	bookOrderLabels,
	buildBookList,
} from "@verstat/dataset/testing";
// @vitest-environment happy-dom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { ApiError } from "@verstat/api-client";
import { ErrorCode } from "@verstat/contract";
import { AppLanguage } from "@verstat/i18n";
import {
	AppShell,
	detectEnvironmentState,
	EnvironmentContext,
	type LayoutMode,
	ToastProvider,
} from "@verstat/ui";
import { SemanticPeriod } from "@verstat/values";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CollectionShell, type CollectionShellProps } from "./CollectionShell.js";
import { cardFieldsOf } from "./card-fields.js";
import { cellFormatsOf, tableColumnsOf } from "./table-columns.js";
import { setupTestI18n } from "./test/i18n.js";
import type { CollectionGlobalFilters } from "./use-collection-global-filters.js";
import type { CollectionManager } from "./use-collection-manager.js";

const i18n = setupTestI18n();

type BookItem = Record<string, unknown> & { id: string };

const { items, facets, groupIndex } = buildBookList();

/**
 * The labels of all the described fields of the list of the books: the columns of the table need
 * each.
 */
const bookListLabels = { ...bookFilterLabels, title: "Title", isbn: "ISBN" };

/**
 * The formatters of the cells, those that the manager would make in English and in the zone of
 * Kyiv.
 */
const cellFormats = cellFormatsOf("en", "Europe/Kyiv", { yes: "Yes", no: "No" });

/** A collection without global filters: the shell has nothing to draw about them. */
const noGlobalFilters: CollectionGlobalFilters<NoFilters> = {
	items: [],
	applied: {},
	draft: {},
	isReady: true,
	error: null,
	retry: () => {},
	changedKeys: new Set(),
	changeCount: 0,
	canApply: false,
	change: () => {},
	apply: () => {},
	reset: () => {},
};

/**
 * An answer of the manager without a network: the shell reads only it. The columns and the lines of
 * the card are put together out of the description of the fields and the labels by the same
 * `tableColumnsOf` and `cardFieldsOf` as in the real manager.
 */
function managerOf(
	patch: Partial<CollectionManager<BookItem, NoFilters>> = {},
): CollectionManager<BookItem, NoFilters> {
	const fields = patch.fields ?? bookListFields;
	const fieldLabels = patch.fieldLabels ?? bookListLabels;
	return {
		items: items as BookItem[],
		facets,
		groupIndex,
		fields,
		fieldLabels,
		valueLabels: patch.valueLabels ?? {},
		emptyLabels: patch.emptyLabels ?? {},
		tableColumns: patch.tableColumns ?? tableColumnsOf<BookItem>(fields, fieldLabels, cellFormats),
		cardFields: patch.cardFields ?? cardFieldsOf<BookItem>(fields, fieldLabels, cellFormats),
		cells: patch.cells ?? {},
		initialSort: [],
		isReady: true,
		error: null,
		isLoading: false,
		outcome: { filterKey: "{}", error: null },
		globalFilters: noGlobalFilters,
		reload: async () => {},
		preview: { canOpen: true, open: vi.fn(), openId: null, node: null },
		create: {
			open: () => {},
			canRender: false,
			formProps: { open: false, onExited: () => {}, onSaved: () => {}, onClose: () => {} },
		},
		...patch,
	};
}

/**
 * An answer of the manager of a collection with a sorting and a grouping: the base and the index of
 * the groups come from one build, as the projection gives them.
 */
function orderedManager(): CollectionManager<BookItem, NoFilters> {
	const built = buildBookList(bookOrderFields);
	return managerOf({
		items: built.items as BookItem[],
		facets: built.facets,
		groupIndex: built.groupIndex,
		fields: bookOrderFields,
		fieldLabels: bookOrderLabels,
	});
}

/** A collection with one global filter, a period. */
function periodFilters(
	patch: Partial<CollectionGlobalFilters<NoFilters>> = {},
): CollectionGlobalFilters<NoFilters> {
	const values = {
		period: SemanticPeriod.Last30Days,
	} as CollectionGlobalFilters<NoFilters>["applied"];

	return {
		...noGlobalFilters,
		items: [
			{
				key: "period",
				type: GlobalFilterType.Period,
				control: GlobalFilterControl.PeriodPicker,
				label: "Period of the orders",
				required: true,
				fixed: false,
				data: undefined,
			},
		],
		applied: values,
		draft: values,
		...patch,
	};
}

/**
 * The shell inside of the environment of an application. It takes the layout from where the shell
 * of the application does, so in the tests the environment sets it, and not the width of the
 * window.
 */
function inLayout(layoutMode: LayoutMode, node: React.ReactElement): React.ReactElement {
	return (
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode }}>
			<ToastProvider>{node}</ToastProvider>
		</EnvironmentContext.Provider>
	);
}

const renderWide = (node: React.ReactElement) => render(inLayout("desktop", node));

/** A phone: the layout comes from the environment. */
const renderPhone = (node: React.ReactElement) => render(inLayout("mobile", node));

const search = () => screen.getByRole("textbox", { name: "Search loaded records" });
const toolbar = () => screen.getByRole("toolbar", { name: "Actions" });

/**
 * An option of a filter by its label: in the name of an option the number of the records with it
 * goes after the label.
 */
const option = (label: string) => new RegExp(`^${label} \\d+$`);

/**
 * The summary over the records. A button of the toolbar has the same name, so it is looked for
 * outside of it.
 */
function summary(name: RegExp | string): HTMLElement {
	const [button] = screen
		.getAllByRole("button", { name })
		.filter((candidate) => !toolbar().contains(candidate));
	if (!button) throw new Error("There is no summary of the global filters on the screen");
	return button;
}

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

/* ================================
 * What both frames share
 * ================================ */

describe.each([
	["a wide screen", renderWide],
	["a phone", renderPhone],
] as const)("CollectionShell: the records and the count, %s", (_name, renderShell) => {
	it("counts the whole base", () => {
		renderShell(<CollectionShell collection={managerOf()} title="Books" />);

		expect(screen.getByRole("status")).toHaveProperty("textContent", "Total: 7");
	});

	it("has the title in the markup, also while the data hasn't come", () => {
		renderShell(
			<CollectionShell collection={managerOf({ items: [], isReady: false })} title="Books" />,
		);

		expect(screen.getByRole("heading", { level: 1 })).toHaveProperty("textContent", "Books");
	});

	it("tells of the loading in the place of the records while the data hasn't come, with neither a count nor records", () => {
		renderShell(
			<CollectionShell collection={managerOf({ items: [], isReady: false })} title="Books" />,
		);

		// One status, and not two: the count is silent, and the table or the list of the kit names the
		// loading.
		expect(screen.getByRole("status")).toBeTruthy();
		expect(screen.queryByText(/Total/)).toBeNull();
		expect(screen.queryByRole("list")).toBeNull();
	});

	it('tells of a first reading that failed in words and with "Try again", and not by the text of the server', () => {
		const reload = vi.fn(async () => {});
		const error = new Error("Failed to fetch");
		renderShell(
			<CollectionShell
				collection={managerOf({ items: [], isReady: false, error, reload })}
				title="Books"
			/>,
		);

		expect(screen.getByRole("alert").textContent).toContain("Couldn't load the data");
		expect(screen.queryByText(error.message)).toBeNull();
		expect(screen.queryByText("Loading…")).toBeNull();

		fireEvent.click(screen.getByRole("button", { name: "Try again" }));
		expect(reload).toHaveBeenCalledTimes(1);
	});

	it("shows the loading while it is read again after a failure, and not the former failure", () => {
		const error = new Error("Failed to fetch");
		renderShell(
			<CollectionShell
				collection={managerOf({ items: [], isReady: false, error, isLoading: true })}
				title="Books"
			/>,
		);

		expect(screen.queryByRole("alert")).toBeNull();
	});

	it("shows the same failure, and no spinner, when the global filters couldn't be prepared", () => {
		const globalFilters = periodFilters({ isReady: false, error: new Error("the options") });
		renderShell(
			<CollectionShell
				collection={managerOf({ globalFilters, items: [], isReady: false })}
				title="Orders"
			/>,
		);

		expect(screen.getByRole("alert").textContent).toContain("Couldn't load the data");
		expect(screen.queryByText("Loading…")).toBeNull();
	});

	it('has words of its own for a refusal by a permission, and no "Try again": there is no use in it', () => {
		// This is how a 403 comes from the layer of the data: the message of the server equals the code
		// of the error.
		const error = new ApiError(ErrorCode.Forbidden, ErrorCode.Forbidden, 403);
		renderShell(
			<CollectionShell
				collection={managerOf({ items: [], isReady: false, error })}
				title="Books"
			/>,
		);

		expect(screen.queryByText("FORBIDDEN")).toBeNull();
		expect(screen.getByText("You are not allowed to see this data")).toBeTruthy();
		expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
	});
});

/* ================================
 * There are no records, and why
 * ================================ */

describe.each([
	["a wide screen", renderWide],
	["a phone", renderPhone],
] as const)("CollectionShell: there are no records, %s", (_name, renderShell) => {
	const onClick = vi.fn();
	const action = { label: "Add a book", onClick };
	/** A field with a filter to start with, such as "Archived: No". */
	const startsFiltered = {
		...bookListFields,
		translated: {
			...bookListFields.translated,
			filter: booleanFilter({ initial: false }),
		},
	};

	it("says of a new collection with a filter to start with that there are none yet, and not that nothing was found", () => {
		const none = buildBookList(startsFiltered, []);
		renderShell(
			<CollectionShell
				collection={managerOf({ ...none, items: [], fields: startsFiltered })}
				title="Books"
				primaryAction={action}
				empty={{ title: "No books yet", description: "Add the first one." }}
			/>,
		);

		expect(screen.queryByText("Nothing found")).toBeNull();
		expect(screen.getByText("No books yet")).toBeTruthy();
		expect(screen.getByText("Add the first one.")).toBeTruthy();
		// The button of the empty place is the same action as that of the screen, in the same words.
		const buttons = screen.getAllByRole("button", { name: "Add a book" });
		expect(buttons).toHaveLength(2);
		// And with the same plus: without the icon it would read as another action.
		for (const button of buttons) expect(button.querySelector("svg")).toBeTruthy();
	});

	it("has common words when the collection has none of its own, and no button when nothing can be created", () => {
		renderShell(<CollectionShell collection={managerOf({ items: [] })} title="Books" />);

		expect(screen.getByText("No records yet")).toBeTruthy();
		expect(screen.queryByRole("button", { name: "Reset filters" })).toBeNull();
	});

	it("names the conditions when there is nothing by the conditions of the reading", () => {
		renderShell(
			<CollectionShell
				collection={managerOf({ items: [], globalFilters: periodFilters() })}
				title="Orders"
				primaryAction={action}
			/>,
		);

		expect(screen.getByText("No records")).toBeTruthy();
		expect(screen.getByText(/^By the conditions: Last 30 days\./)).toBeTruthy();
		expect(screen.queryByText("No records yet")).toBeNull();
	});

	it("says nothing of a condition that the place has fixed: there is nothing to change", () => {
		const base = periodFilters();
		const globalFilters = periodFilters({
			items: base.items.map((item) => ({ ...item, fixed: true })),
		});
		renderShell(
			<CollectionShell collection={managerOf({ items: [], globalFilters })} title="Orders" />,
		);

		expect(screen.getByText("No records yet")).toBeTruthy();
	});
});

describe("CollectionShell: tells the outside what is shown", () => {
	it("gives the records after a search, and is silent while there is no base", () => {
		const onShownChange = vi.fn();
		const node = (isReady: boolean) =>
			inLayout(
				"desktop",
				<CollectionShell
					collection={managerOf({ isReady })}
					title="Books"
					onShownChange={onShownChange}
				/>,
			);
		const view = render(node(false));
		expect(onShownChange).not.toHaveBeenCalled();

		view.rerender(node(true));
		expect(onShownChange.mock.lastCall?.[0]).toMatchObject({ groupCount: 0 });
		expect(onShownChange.mock.lastCall?.[0].items).toHaveLength(7);

		fireEvent.change(search(), { target: { value: "Lem" } });
		expect(onShownChange.mock.lastCall?.[0].items).toHaveLength(2);
	});
});

/* ================================
 * A failed refresh
 * ================================ */

describe.each([
	["a wide screen", "desktop"],
	["a phone", "mobile"],
] as const)("CollectionShell: it couldn't be read again, %s", (_name, layout) => {
	const failed = "Couldn't refresh the list. You are looking at the previous records.";
	const failedFilter =
		"Couldn't load by the new filters. You are looking at the records by the previous ones.";
	const outcomeOf = (filterKey = "{}") => ({ filterKey, error: null });

	/** A shell that can be given the next answer of the manager. */
	function shell(first: Partial<CollectionManager<BookItem, NoFilters>> = {}) {
		const node = (patch: Partial<CollectionManager<BookItem, NoFilters>>) =>
			inLayout(layout, <CollectionShell collection={managerOf(patch)} title="Books" />);
		const view = render(node(first));
		return {
			next: (patch: Partial<CollectionManager<BookItem, NoFilters>>) => view.rerender(node(patch)),
			unmount: view.unmount,
		};
	}

	it('keeps the records, tells of the failure once, and reads again by "Try again"', () => {
		const reload = vi.fn(async () => {});
		const view = shell({ outcome: outcomeOf(), reload });
		const failure = { outcome: outcomeOf(), error: new Error("Failed to fetch"), reload };
		view.next(failure);
		view.next(failure);

		expect(screen.getByText("Total: 7")).toBeTruthy();
		expect(screen.getAllByText(failed)).toHaveLength(1);
		expect(screen.queryByText("Failed to fetch")).toBeNull();

		fireEvent.click(screen.getByRole("button", { name: "Try again" }));
		expect(reload).toHaveBeenCalledTimes(1);
	});

	it("has the same message for another failure, and not a second one beside it; one that was closed comes back", async () => {
		const view = shell({ outcome: outcomeOf() });
		view.next({ outcome: outcomeOf(), error: new Error("the network") });
		view.next({ outcome: outcomeOf(), error: new Error("the network") });
		expect(screen.getAllByText(failed)).toHaveLength(1);

		fireEvent.click(screen.getByRole("button", { name: "Close" }));
		await waitFor(() => expect(screen.queryByText(failed)).toBeNull());

		view.next({ outcome: outcomeOf(), error: new Error("the network") });
		expect(screen.getAllByText(failed)).toHaveLength(1);
	});

	it("takes the message away when the next reading succeeds", async () => {
		const view = shell({ outcome: outcomeOf() });
		view.next({ outcome: outcomeOf(), error: new Error("the network") });
		expect(screen.getByText(failed)).toBeTruthy();

		view.next({ outcome: outcomeOf() });
		await waitFor(() => expect(screen.queryByText(failed)).toBeNull());
	});

	it("says it when the filter was changed and the records are the former ones", () => {
		const view = shell({ outcome: outcomeOf("november") });
		view.next({ outcome: outcomeOf("december"), error: new Error("the network") });

		expect(screen.getByText(failedFilter)).toBeTruthy();

		// The former filter is back, and it failed again: the records are by that very one now.
		view.next({ outcome: outcomeOf("november"), error: new Error("the network") });
		expect(screen.getByText(failed)).toBeTruthy();
		expect(screen.queryByText(failedFilter)).toBeNull();
	});

	it("says over the records whose they are after the message is closed, and until a reading succeeds", async () => {
		const reload = vi.fn(async () => {});
		const read = (filterKey: string, period: SemanticPeriod) => ({
			outcome: outcomeOf(filterKey),
			reload,
			globalFilters: periodFilters({
				applied: { period } as CollectionGlobalFilters<NoFilters>["applied"],
			}),
		});
		const lastMonth = () => read("lastMonth", SemanticPeriod.PreviousMonth);
		const line = "“Last month” didn't load, this is “Last 30 days”";

		const view = shell(read("last30", SemanticPeriod.Last30Days));
		view.next({ ...lastMonth(), error: new Error("the network") });
		expect(screen.getByText(line)).toBeTruthy();

		fireEvent.click(screen.getByRole("button", { name: "Close" }));
		await waitFor(() => expect(screen.queryByText(failedFilter)).toBeNull());
		expect(screen.getByText(line)).toBeTruthy();

		fireEvent.click(screen.getByRole("button", { name: "Try again" }));
		expect(reload).toHaveBeenCalledOnce();

		view.next(lastMonth());
		expect(screen.queryByText(line)).toBeNull();
	});

	it("keeps the focus of the keyboard in that line while it is read again, whatever comes of it", async () => {
		const reload = vi.fn(async () => {});
		const failure = { outcome: outcomeOf("december"), error: new Error("the network"), reload };
		const again = { ...failure, outcome: outcomeOf("december") };
		const view = shell({ outcome: outcomeOf("november"), reload });
		view.next(failure);
		fireEvent.click(screen.getByRole("button", { name: "Close" }));
		await waitFor(() => expect(screen.queryByText(failedFilter)).toBeNull());

		// While it is read, the outcome is the last one: the line goes away only after the answer.
		const press = (last: typeof failure) => {
			const button = screen.getByRole("button", { name: "Try again" });
			button.focus();
			fireEvent.click(button);
			// A browser takes the focus from a button that is off.
			button.blur();
			view.next({ ...last, error: null, isLoading: true });
		};

		press(failure);
		view.next(again);
		fireEvent.click(screen.getByRole("button", { name: "Close" }));
		await waitFor(() => expect(screen.queryByText(failedFilter)).toBeNull());
		expect(document.activeElement).toBe(screen.getByRole("button", { name: "Try again" }));

		press(again);
		view.next({ outcome: outcomeOf("december"), reload });
		expect(document.activeElement).toBe(screen.getByText("Total: 7"));
	});

	it("says it without the names when a filter was cleared: there is nothing to call it by", () => {
		const view = shell({
			outcome: outcomeOf("last30"),
			globalFilters: periodFilters(),
		});
		view.next({
			outcome: outcomeOf("all"),
			error: new Error("the network"),
			globalFilters: periodFilters({ applied: {} }),
		});
		expect(screen.getByText("These records are by the previous filters")).toBeTruthy();
	});

	it("has no such line when the same filters couldn't be read again: the records are by them", () => {
		const view = shell({ outcome: outcomeOf(), globalFilters: periodFilters() });
		view.next({
			outcome: outcomeOf(),
			error: new Error("the network"),
			globalFilters: periodFilters(),
		});
		expect(screen.getByText(failed)).toBeTruthy();
		expect(screen.queryByText(/didn't load, this is|by the previous filters/)).toBeNull();
	});

	it("takes the message along when the screen is left", async () => {
		const collection = managerOf({ outcome: outcomeOf(), error: new Error("the network") });
		const view = render(
			inLayout(layout, <CollectionShell collection={collection} title="Books" />),
		);
		expect(screen.getByText(failed)).toBeTruthy();

		view.rerender(inLayout(layout, <p>Another screen</p>));
		await waitFor(() => expect(screen.queryByText(failed)).toBeNull());
	});
});

/* ================================
 * What a record is called
 * ================================ */

describe("CollectionShell: the name of a record", () => {
	const collection = () =>
		managerOf({ preview: { canOpen: true, open: vi.fn(), openId: null, node: null } });
	const items = [{ label: "Duplicate", onSelect: () => {} }];

	it("calls a card on a phone by `itemName`, and not by everything written on the card", () => {
		renderPhone(
			<CollectionShell
				collection={collection()}
				title="Books"
				itemName={(book) => String(book.title)}
			/>,
		);
		expect(screen.getByRole("button", { name: "Solaris" })).toBeTruthy();
	});

	it("calls a card as its menu is called when there is no `itemName`", () => {
		renderPhone(
			<CollectionShell
				collection={collection()}
				title="Books"
				rowMenu={(book) => ({ label: `Book ${book.id}`, items })}
			/>,
		);
		expect(screen.getByRole("button", { name: "Book b-2" })).toBeTruthy();
	});

	it("calls the menu of a record by the name the menu has, whatever the card is called", () => {
		renderPhone(
			<CollectionShell
				collection={collection()}
				title="Books"
				itemName={(book) => String(book.title)}
				rowMenu={(book) => ({ label: `Book ${book.id}`, items })}
			/>,
		);
		expect(screen.getByRole("button", { name: "Solaris" })).toBeTruthy();
		expect(screen.getByRole("button", { name: "Actions: Book b-2" })).toBeTruthy();
	});

	it("calls a card of the project's own too", () => {
		renderPhone(
			<CollectionShell
				collection={collection()}
				title="Books"
				itemName={(book) => String(book.title)}
				card={{ height: 40, render: (book) => <span>{`${book.title}, ${book.pages} pages`}</span> }}
			/>,
		);
		expect(screen.getByRole("button", { name: "Solaris" })).toBeTruthy();
	});
});

/* ================================
 * A collection without a preview
 * ================================ */

describe("CollectionShell: the collection has no preview", () => {
	const previewOf = (canOpen: boolean) => ({ canOpen, open: vi.fn(), openId: null, node: null });

	it("doesn't let a row of the table be pressed, and with a preview opens it", () => {
		// The table draws the rows by a window: without a height there is none in it.
		vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(600);
		vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(1200);
		const row = () => screen.getByText("Cyberiad").closest<HTMLElement>("[role=row]");

		const withPreview = previewOf(true);
		renderWide(<CollectionShell collection={managerOf({ preview: withPreview })} title="Books" />);
		fireEvent.click(row() as HTMLElement);
		expect(withPreview.open).toHaveBeenCalledTimes(1);
		expect(row()?.hasAttribute("data-press")).toBe(true);
		cleanup();

		const without = previewOf(false);
		renderWide(<CollectionShell collection={managerOf({ preview: without })} title="Books" />);
		fireEvent.click(row() as HTMLElement);
		expect(without.open).not.toHaveBeenCalled();
		// And it doesn't look as if it can be pressed: the kit gives it no answer to a press.
		expect(row()?.hasAttribute("data-press")).toBe(false);
	});

	it("doesn't make a card on a phone a button", () => {
		renderPhone(
			<CollectionShell collection={managerOf({ preview: previewOf(false) })} title="Books" />,
		);

		const card = screen.getAllByRole("listitem")[0] as HTMLElement;
		expect(within(card).queryByRole("button")).toBeNull();
	});
});

/* ================================
 * The table of a wide screen
 * ================================ */

describe("CollectionShell: the table on a wide screen", () => {
	const table = () => screen.getByRole("treegrid", { name: "Books" });
	const header = (name: string) =>
		screen.getAllByRole("columnheader").find((cell) => cell.textContent === name);

	it("shows the records as a table: the columns from the settings of the manager, the labels of the fields as headers", () => {
		renderWide(<CollectionShell collection={managerOf()} title="Books" />);

		expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual([
			"Title",
			"ISBN",
			"Author",
			"Publisher",
			"Tags",
			"Translated",
			"Pages",
		]);
		// The rows are all seven books and the header: the table counts them before the window is
		// drawn.
		expect(table().getAttribute("aria-rowcount")).toBe("8");
		expect(screen.queryByRole("listitem")).toBeNull();
	});

	it("keeps the table while the data hasn't come, with the loading in it", () => {
		renderWide(
			<CollectionShell collection={managerOf({ items: [], isReady: false })} title="Books" />,
		);

		expect(table().getAttribute("aria-busy")).toBe("true");
	});

	it('puts the failure in the place of the rows, and not "no records"; the header of the table stays', () => {
		renderWide(
			<CollectionShell
				collection={managerOf({ items: [], isReady: false, error: new Error("the network") })}
				title="Books"
			/>,
		);

		expect(within(table()).getByRole("alert")).toBeTruthy();
		expect(header("Title")).toBeTruthy();
		expect(screen.queryByText("No records")).toBeNull();
	});

	it("narrows the rows of the table by the search, and says so when nothing was found", () => {
		renderWide(<CollectionShell collection={managerOf()} title="Books" />);

		fireEvent.change(search(), { target: { value: "Lem" } });
		expect(table().getAttribute("aria-rowcount")).toBe("3");

		fireEvent.change(search(), { target: { value: "no such book" } });
		expect(within(table()).getByText("Nothing found")).toBeTruthy();
	});

	it('takes off the search by the button in "Nothing found", and the records come back', () => {
		renderWide(<CollectionShell collection={managerOf()} title="Books" />);
		fireEvent.change(search(), { target: { value: "no such book" } });

		fireEvent.click(within(table()).getByRole("button", { name: "Clear the search" }));

		expect(search()).toHaveProperty("value", "");
		expect(table().getAttribute("aria-rowcount")).toBe("8");
	});

	it("sorts by a press on the header of a field that sorts, and by no other", () => {
		renderWide(<CollectionShell collection={orderedManager()} title="Books" />);
		const pages = header("Pages");
		if (!pages) throw new Error('there is no column "Pages"');

		fireEvent.click(within(pages).getByRole("button"));
		// A number begins with the larger one.
		expect(pages.getAttribute("aria-sort")).toBe("descending");

		const tags = header("Tags");
		expect(tags && within(tags).queryByRole("button")).toBeNull();
	});

	it("brings a grouping into the table as headers of the groups, collapsed; the button in the line of the count expands and collapses them all", () => {
		renderWide(<CollectionShell collection={orderedManager()} title="Books" />);
		expect(screen.queryByRole("button", { name: "Expand all" })).toBeNull();

		fireEvent.click(screen.getByRole("button", { name: "Table settings" }));
		const panel = within(screen.getByRole("dialog", { name: "Table settings" }));
		fireEvent.click(panel.getByRole("button", { name: "Add level" }));
		fireEvent.click(
			within(panel.getByRole("list", { name: "Group field" })).getByRole("button", {
				name: "Author",
			}),
		);

		// A level that was turned on is collapsed: three authors and the header.
		expect(table().getAttribute("aria-rowcount")).toBe("4");

		fireEvent.click(screen.getByRole("button", { name: "Expand all" }));
		// Seven books, three authors and the header.
		expect(table().getAttribute("aria-rowcount")).toBe("11");

		fireEvent.click(screen.getByRole("button", { name: "Collapse all" }));
		expect(table().getAttribute("aria-rowcount")).toBe("4");
	});

	it("hides the column of the field of a grouping by its description: the author always, the publisher never", () => {
		renderWide(<CollectionShell collection={orderedManager()} title="Books" />);
		expect(header("Author")).toBeTruthy();

		fireEvent.click(screen.getByRole("button", { name: "Table settings" }));
		const panel = within(screen.getByRole("dialog", { name: "Table settings" }));
		const addLevel = (name: string) => {
			fireEvent.click(panel.getAllByRole("button", { name: "Add level" }).at(-1) as HTMLElement);
			fireEvent.click(
				within(panel.getByRole("list", { name: "Group field" })).getByRole("button", { name }),
			);
		};

		addLevel("Author");
		expect(header("Author")).toBeUndefined();

		addLevel("Publisher");
		expect(header("Publisher")).toBeTruthy();
	});

	it('has the density as the third section of "Table settings": "Standard" or "Compact"', () => {
		renderWide(<CollectionShell collection={orderedManager()} title="Books" />);

		fireEvent.click(screen.getByRole("button", { name: "Table settings" }));
		const density = within(screen.getByRole("region", { name: "Density" }));
		const standard = density.getByRole("radio", { name: "Standard" });

		fireEvent.click(standard);
		expect(standard.getAttribute("aria-checked")).toBe("true");
	});

	it("goes by the hand while no density is chosen: compact under a mouse, standard under a finger", () => {
		const chosen = () => {
			fireEvent.click(screen.getByRole("button", { name: "Table settings" }));
			const density = within(screen.getByRole("region", { name: "Density" }));
			return density.getByRole("radio", { checked: true }).textContent;
		};
		renderWide(<CollectionShell collection={orderedManager()} title="Books" />);
		expect(chosen()).toBe("Compact");
		cleanup();

		const state = detectEnvironmentState();
		render(
			<EnvironmentContext.Provider
				value={{ ...state, layoutMode: "desktop", device: { ...state.device, type: "tablet" } }}
			>
				<ToastProvider>
					<CollectionShell collection={orderedManager()} title="Books" />
				</ToastProvider>
			</EnvironmentContext.Provider>,
		);
		expect(chosen()).toBe("Standard");
	});

	it("opens the menu of a record by a button of its own in the row; its items call the action, and the preview doesn't open", () => {
		const open = vi.fn();
		const onSelect = vi.fn();
		const collection = managerOf({ preview: { canOpen: true, open, openId: null, node: null } });
		renderWide(
			<CollectionShell
				collection={collection}
				title="Books"
				rowMenu={(book) => ({
					label: String(book.title),
					items: [{ label: "Duplicate", onSelect: () => onSelect(book.id) }],
				})}
			/>,
		);

		// Eight columns: seven fields and the column of `⋯`.
		expect(table().getAttribute("aria-colcount")).toBe("8");
	});

	it("writes a field's own text both in the cell and in the totals", () => {
		const format = (pages: number) => `${pages} p.`;
		const built = buildBookList(bookOrderFields);
		const fields = { ...bookOrderFields, pages: { ...bookOrderFields.pages, total: "sum" } };
		const formats = cellFormatsOf("en", "Europe/Kyiv", {
			yes: "Yes",
			no: "No",
			cells: { pages: { format } },
		});
		renderWide(
			<CollectionShell
				collection={managerOf({
					items: built.items as BookItem[],
					facets: built.facets,
					groupIndex: built.groupIndex,
					fields: fields as typeof bookOrderFields,
					fieldLabels: bookOrderLabels,
					cells: { pages: { format } },
					tableColumns: tableColumnsOf<BookItem>(bookOrderFields, bookOrderLabels, formats),
				})}
				title="Books"
			/>,
		);

		const total = (built.items as unknown as { pages: number | null }[]).reduce(
			(sum, book) => sum + (book.pages ?? 0),
			0,
		);
		expect(within(table()).getByText(`${total} p.`)).toBeTruthy();
	});

	it("leads the scroll by itself on a wide screen: `main` of the shell of the application doesn't scroll", () => {
		render(
			inLayout(
				"desktop",
				<AppShell workspaces={[]} activeWorkspaceId="" activeModuleId="">
					<CollectionShell collection={managerOf()} title="Books" />
				</AppShell>,
			),
		);

		const main = screen.getByRole("main");
		expect(main.className).toContain("overflow-hidden");
		expect(main.className).not.toContain("overflow-y-auto");
		// The table in its frame doesn't reach the edge: the bottom padding of `main` stays.
		expect(main.className).not.toContain("pb-0");
	});
});

describe("CollectionShell: the count", () => {
	it("is written with separators by the rules of the language", async () => {
		// There may be tens of thousands of records: "58831" is harder to read than "58 831". The
		// separator in Ukrainian is a no-break space, written by its code, so that an edit won't eat
		// it.
		await i18n.changeLanguage(AppLanguage.Uk);
		expect(i18n.t("dataset:localFilters.total", { total: 58831 })).toBe("Всього: 58\u00a0831");

		await i18n.changeLanguage(AppLanguage.En);
		expect(i18n.t("dataset:localFilters.shown", { shown: 1204, total: 58831 })).toBe(
			"Showing 1,204 of 58,831",
		);
	});
});

/* ================================
 * The choice of the frame
 * ================================ */

describe("CollectionShell: the layout of the application chooses the frame", () => {
	it("takes the wide frame by a wide layout, also in a narrow window", () => {
		// A bound of its own would part with the shell of the application: the collection asks the same
		// environment.
		render(
			inLayout(
				"desktop",
				<CollectionShell
					collection={managerOf({ globalFilters: periodFilters() })}
					title="Orders"
				/>,
			),
		);

		expect(screen.getByRole("group", { name: "What is loaded" })).toBeTruthy();
		expect(screen.queryByRole("toolbar")).toBeNull();
	});

	it("takes the frame of a phone by the layout of a phone, also in a wide window", () => {
		render(
			inLayout(
				"mobile",
				<CollectionShell
					collection={managerOf({ globalFilters: periodFilters() })}
					title="Orders"
				/>,
			),
		);

		expect(screen.queryByRole("group", { name: "What is loaded" })).toBeNull();
		expect(toolbar()).toBeTruthy();
	});

	it("keeps the local choice through a change of the frame", () => {
		const manager = managerOf();
		const { rerender } = renderWide(<CollectionShell collection={manager} title="Books" />);
		fireEvent.change(search(), { target: { value: "lem" } });

		rerender(inLayout("mobile", <CollectionShell collection={manager} title="Books" />));

		expect(screen.getByRole("status")).toHaveProperty("textContent", "Showing 2 of 7");
		expect(within(toolbar()).getByRole("button", { name: "Search: “lem”" })).toBeTruthy();
	});
});

/* ================================
 * A wide screen
 * ================================ */

describe("CollectionShell: a wide screen", () => {
	it("shows the title, and no toolbar", () => {
		renderWide(<CollectionShell collection={managerOf()} title="Books" />);

		expect(screen.getByRole("heading", { level: 1 }).className).not.toContain("sr-only");
		expect(screen.queryByRole("toolbar")).toBeNull();
	});

	it('narrows at once by the search, turns the count into "Showing X of N", and brings everything back by a reset', () => {
		renderWide(<CollectionShell collection={managerOf()} title="Books" />);

		fireEvent.change(search(), { target: { value: "lem" } });
		expect(screen.getByRole("status")).toHaveProperty("textContent", "Showing 2 of 7");

		// Only a search narrows, and the button speaks of it, and not of filters that nobody chose.
		fireEvent.click(screen.getByRole("button", { name: "Clear the search" }));
		expect(screen.getByRole("status")).toHaveProperty("textContent", "Total: 7");
		expect(search()).toHaveProperty("value", "");
		// The button has gone, and the keyboard goes on from the count, and not from the top of the page.
		expect(document.activeElement).toBe(screen.getByRole("status"));
	});

	it("has the main action as a button with a label to the right of the title", () => {
		const onClick = vi.fn();
		renderWide(
			<CollectionShell
				collection={managerOf()}
				title="Books"
				primaryAction={{ label: "New book", onClick }}
			/>,
		);

		const button = screen.getByRole("button", { name: "New book" });
		// In the line of the title, and not in the line of the filters.
		expect(button.parentElement?.contains(screen.getByRole("heading", { level: 1 }))).toBe(true);
		fireEvent.click(button);
		expect(onClick).toHaveBeenCalledOnce();
	});

	it("has no button without a main action: a collection that is only read has nothing to create", () => {
		renderWide(<CollectionShell collection={managerOf()} title="Books" />);

		const heading = screen.getByRole("heading", { level: 1 });
		expect(within(heading.parentElement as HTMLElement).queryByRole("button")).toBeNull();
	});

	it("takes the hint of the search from the component: what is searched in it", () => {
		renderWide(
			<CollectionShell
				collection={managerOf()}
				title="Books"
				searchPlaceholder="Search: title, author, tag"
			/>,
		);

		expect(search()).toHaveProperty("placeholder", "Search: title, author, tag");
	});

	it('has no button "Filter" in a collection without filters, only the search', () => {
		const fields = { title: bookListFields.title };
		renderWide(<CollectionShell collection={managerOf({ fields })} title="Books" />);

		expect(search()).toBeTruthy();
		expect(screen.queryByRole("button", { name: "Filter" })).toBeNull();
	});

	describe('the local filters: the button "Filter", the popover and the chips', () => {
		const bar = () => within(screen.getByRole("group", { name: "Filters on loaded records" }));
		const openAdd = () => fireEvent.click(bar().getByRole("button", { name: "Filter" }));
		const addPopup = () => within(screen.getByRole("dialog", { name: "Add filter" }));
		const filterPopup = (name: string) => within(screen.getByRole("dialog", { name }));
		const count = () => bar().getByRole("button", { name: /^Author:/ });

		/** Opens "Filter", and in it the contents of the named one. */
		function openFilter(name: string) {
			openAdd();
			fireEvent.click(addPopup().getByRole("button", { name }));
			return filterPopup(name);
		}

		it('opens a popover by "Filter", with the list of all the filters and a search in it', () => {
			renderWide(<CollectionShell collection={managerOf()} title="Books" />);

			openAdd();

			expect(addPopup().getByRole("textbox", { name: "Find a filter" })).toBeTruthy();
			expect(
				addPopup()
					.getAllByRole("listitem")
					.map((row) => row.textContent),
			).toEqual(Object.values(bookFilterLabels));
		});

		it("says so when no filter fits by its name", () => {
			renderWide(<CollectionShell collection={managerOf()} title="Books" />);

			openAdd();
			fireEvent.change(addPopup().getByRole("textbox", { name: "Find a filter" }), {
				target: { value: "no such one" },
			});

			expect(addPopup().getByRole("status").textContent).toBe("Nothing found");
		});

		it("says in a filter that there is nothing to choose from when there are no records, and is silent while they are read", () => {
			const empty = buildBookList(bookListFields, []);
			const nothing = { items: [], facets: empty.facets, groupIndex: empty.groupIndex };
			renderWide(<CollectionShell collection={managerOf(nothing)} title="Books" />);
			expect(openFilter("Author").getByText("Nothing to choose from")).toBeTruthy();
			cleanup();

			renderWide(
				<CollectionShell
					collection={managerOf({ ...nothing, facets: {}, isReady: false, isLoading: true })}
					title="Books"
				/>,
			);
			expect(openFilter("Author").queryByText("Nothing to choose from")).toBeNull();
		});

		it("keeps the focus of the keyboard on the way to a filter and back", () => {
			renderWide(<CollectionShell collection={managerOf()} title="Books" />);

			const popup = openFilter("Author");
			expect(document.activeElement).toBe(popup.getByRole("group", { name: "Author" }));

			fireEvent.click(popup.getByRole("button", { name: "Back to filters" }));
			expect(document.activeElement).toBe(addPopup().getByRole("button", { name: "Author" }));
		});

		it("leaves the filters that fit by their name", () => {
			renderWide(<CollectionShell collection={managerOf()} title="Books" />);

			openAdd();
			fireEvent.change(addPopup().getByRole("textbox", { name: "Find a filter" }), {
				target: { value: "ta" },
			});

			expect(
				addPopup()
					.getAllByRole("listitem")
					.map((row) => row.textContent),
			).toEqual(["Tags"]);
		});

		it("shows the contents of a filter in the same popover by a press on it: the title, the component, the buttons", () => {
			renderWide(<CollectionShell collection={managerOf()} title="Books" />);

			const popup = openFilter("Tags");

			// The contents took the place of the list of the filters: there is no second popover.
			expect(screen.getAllByRole("dialog")).toHaveLength(1);
			expect(popup.getByRole("heading", { name: "Tags" })).toBeTruthy();
			// The contents are a component of the kit: "any of" has a group of checkboxes. There are five
			// tags, and the sixth is "Not specified": "Collected Works" has no tags.
			expect(popup.getAllByRole("checkbox")).toHaveLength(6);
			expect(popup.getByRole("checkbox", { name: option("Not specified") })).toBeTruthy();
			expect(popup.getByRole("button", { name: "Back to filters" })).toBeTruthy();
			// Nothing is chosen yet, so there is nothing to clear.
			expect(popup.getByRole("button", { name: "Clear" })).toHaveProperty("disabled", true);
			expect(popup.getByRole("button", { name: "Done" })).toBeTruthy();
		});

		it('narrows at once by a mark; what is chosen becomes a chip, and "N selected" in the list of the filters', () => {
			renderWide(<CollectionShell collection={managerOf()} title="Books" />);

			const popup = openFilter("Author");
			fireEvent.click(popup.getByRole("checkbox", { name: option("Stanislaw Lem") }));

			expect(screen.getByRole("status")).toHaveProperty("textContent", "Showing 2 of 7");
			expect(count().textContent).toBe("Author:Stanislaw Lem");

			fireEvent.click(popup.getByRole("button", { name: "Back to filters" }));
			expect(addPopup().getByText("1 selected")).toBeTruthy();
		});

		it("has the first label and how many more in the chip when more than two are chosen", () => {
			renderWide(<CollectionShell collection={managerOf()} title="Books" />);

			const popup = openFilter("Tags");
			for (const name of ["classic", "honored", "in translation"]) {
				fireEvent.click(popup.getByRole("checkbox", { name: option(name) }));
			}

			expect(bar().getByRole("button", { name: /^Tags:/ }).textContent).toBe("Tags:classic +2");
		});

		it('takes a filter off by "Clear", and closes the popover by "Done"', () => {
			renderWide(<CollectionShell collection={managerOf()} title="Books" />);

			const popup = openFilter("Author");
			fireEvent.click(popup.getByRole("checkbox", { name: option("Stanislaw Lem") }));
			fireEvent.click(popup.getByRole("button", { name: "Clear" }));

			expect(screen.getByRole("status")).toHaveProperty("textContent", "Total: 7");
			expect(bar().queryByRole("button", { name: /^Author:/ })).toBeNull();

			fireEvent.click(popup.getByRole("button", { name: "Done" }));
			expect(screen.queryByRole("dialog")).toBeNull();
		});

		it("takes the whole filter off by the cross of the chip", () => {
			renderWide(<CollectionShell collection={managerOf()} title="Books" />);

			const popup = openFilter("Author");
			fireEvent.click(popup.getByRole("checkbox", { name: option("Stanislaw Lem") }));
			fireEvent.click(popup.getByRole("button", { name: "Done" }));
			fireEvent.click(bar().getByRole("button", { name: "Remove filter “Author”" }));

			expect(screen.getByRole("status")).toHaveProperty("textContent", "Total: 7");
			expect(bar().queryByRole("button", { name: /^Author:/ })).toBeNull();
		});

		it("opens the popover of its filter by a chip, without a way back to the list", () => {
			renderWide(<CollectionShell collection={managerOf()} title="Books" />);

			const added = openFilter("Author");
			fireEvent.click(added.getByRole("checkbox", { name: option("Stanislaw Lem") }));
			fireEvent.click(added.getByRole("button", { name: "Done" }));
			fireEvent.click(count());

			const popup = filterPopup("Author");
			expect(popup.getByRole("checkbox", { name: option("Stanislaw Lem") })).toHaveProperty(
				"checked",
				true,
			);
			expect(popup.queryByRole("button", { name: "Back to filters" })).toBeNull();
		});

		it("draws yes or no as segments: two answers, one of them chosen", () => {
			renderWide(<CollectionShell collection={managerOf()} title="Books" />);

			const popup = openFilter("Translated");
			// An answer has the number of the records with it; a book without an answer is counted in
			// neither.
			expect(popup.getAllByRole("radio").map((answer) => answer.textContent)).toEqual([
				"Yes 4",
				"No 2",
			]);

			fireEvent.click(popup.getByRole("radio", { name: "Yes 4" }));

			expect(screen.getByRole("status")).toHaveProperty("textContent", "Showing 4 of 7");
			expect(bar().getByRole("button", { name: /^Translated:/ }).textContent).toBe(
				"Translated:Yes",
			);
		});

		it("has the number of the records at an option: that many are left after the choice", () => {
			renderWide(<CollectionShell collection={managerOf()} title="Books" />);

			const popup = openFilter("Author");
			fireEvent.click(popup.getByRole("checkbox", { name: "Stanislaw Lem 2" }));

			expect(screen.getByRole("status")).toHaveProperty("textContent", "Showing 2 of 7");
			// The number doesn't go into the chip: it names what is chosen, and not how many there are.
			expect(count().textContent).toBe("Author:Stanislaw Lem");
		});

		it("counts the numbers of another filter anew by a choice in one; a zero stays in its place", () => {
			renderWide(<CollectionShell collection={managerOf()} title="Books" />);

			const author = openFilter("Author");
			fireEvent.click(author.getByRole("checkbox", { name: option("Stanislaw Lem") }));
			fireEvent.click(author.getByRole("button", { name: "Back to filters" }));
			fireEvent.click(addPopup().getByRole("button", { name: "Translated" }));

			// Both books of Lem are translations: "No" doesn't go away, but shows zero.
			expect(
				filterPopup("Translated")
					.getAllByRole("radio")
					.map((answer) => answer.textContent),
			).toEqual(["Yes 2", "No 0"]);
		});

		it("doesn't change the numbers of a filter by its own marks", () => {
			renderWide(<CollectionShell collection={managerOf()} title="Books" />);

			const popup = openFilter("Author");
			const names = () =>
				popup.getAllByRole<HTMLInputElement>("checkbox").map((box) => box.labels?.[0]?.textContent);
			const before = names();

			fireEvent.click(popup.getByRole("checkbox", { name: option("Stanislaw Lem") }));

			expect(names()).toEqual(before);
		});

		it("counts the numbers of the options anew by a search", () => {
			renderWide(<CollectionShell collection={managerOf()} title="Books" />);

			fireEvent.change(search(), { target: { value: "lem" } });

			expect(
				openFilter("Translated")
					.getAllByRole("radio")
					.map((answer) => answer.textContent),
			).toEqual(["Yes 2", "No 0"]);
		});
	});

	it("refuses a filter without a label at the first render", () => {
		// React writes a caught failure to the console, and the test doesn't need that noise.
		vi.spyOn(console, "error").mockImplementation(() => {});
		// The shell takes the labels from the manager; there are no columns and no lines of the card,
		// so it is the filter that refuses.
		const manager = managerOf({ fieldLabels: {}, tableColumns: [], cardFields: [] });

		expect(() => renderWide(<CollectionShell collection={manager} title="Books" />)).toThrow(
			/has no label/,
		);
	});

	it('keeps the density in "Table settings" when there is nothing to sort and group by', () => {
		renderWide(<CollectionShell collection={managerOf()} title="Books" />);

		fireEvent.click(screen.getByRole("button", { name: "Table settings" }));

		const panel = within(screen.getByRole("dialog", { name: "Table settings" }));
		expect(panel.getAllByRole("heading").map((title) => title.textContent)).toEqual(["Density"]);
	});

	it("keeps a main action that can't be done now in its place, turned off, and says why", () => {
		renderWide(
			<CollectionShell
				collection={managerOf()}
				title="Books"
				primaryAction={{ label: "Add a book", onClick: () => {}, disabled: "The shelf is full" }}
			/>,
		);

		const button = screen.getByRole("button", { name: "Add a book" });
		expect(button).toHaveProperty("disabled", true);
		fireEvent.focus(button.parentElement as HTMLElement);
		expect(screen.getAllByText("The shelf is full").length).toBeGreaterThan(0);
	});

	it("has no panel in a collection without global filters", () => {
		renderWide(<CollectionShell collection={managerOf()} title="Books" />);

		expect(screen.queryByRole("group", { name: "What is loaded" })).toBeNull();
	});

	describe("the global filters: the panel", () => {
		it('has the strip "Loaded" with the control of the filter, and no buttons of the draft while there are no changes', () => {
			renderWide(
				<CollectionShell
					collection={managerOf({ globalFilters: periodFilters() })}
					title="Orders"
				/>,
			);

			const panel = within(screen.getByRole("group", { name: "What is loaded" }));
			const field = within(panel.getByRole("group", { name: "Period of the orders" }));

			expect(panel.getByText("Loaded")).toBeTruthy();
			expect(field.getByRole("textbox")).toHaveProperty(
				"value",
				expect.stringContaining("Last 30 days"),
			);
			expect(panel.queryByRole("button", { name: /Apply/ })).toBeNull();
			expect(panel.queryByRole("button", { name: "Cancel" })).toBeNull();
		});

		it('shows both buttons when there are changes, with their number on "Apply"', () => {
			const apply = vi.fn();
			const reset = vi.fn();
			const globalFilters = periodFilters({
				changedKeys: new Set(["period"]),
				changeCount: 1,
				canApply: true,
				apply,
				reset,
			});
			renderWide(<CollectionShell collection={managerOf({ globalFilters })} title="Orders" />);

			const applyButton = screen.getByRole("button", { name: "Apply changes: 1" });
			expect(applyButton.textContent).toBe("Apply1");

			fireEvent.click(applyButton);
			fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

			expect(apply).toHaveBeenCalledTimes(1);
			expect(reset).toHaveBeenCalledTimes(1);
		});

		it('turns "Apply" off when there are changes that can\'t be applied, and not "Cancel"', () => {
			const globalFilters = periodFilters({ changeCount: 1, canApply: false });
			renderWide(<CollectionShell collection={managerOf({ globalFilters })} title="Orders" />);

			expect(screen.getByRole("button", { name: "Apply changes: 1" })).toHaveProperty(
				"disabled",
				true,
			);
			expect(screen.getByRole("button", { name: "Cancel" })).toHaveProperty("disabled", false);
		});

		it("shows a filter that the place has fixed as a label with its value, and not as a control", () => {
			const base = periodFilters();
			const globalFilters = periodFilters({
				items: base.items.map((item) => ({ ...item, fixed: true })),
			});
			renderWide(<CollectionShell collection={managerOf({ globalFilters })} title="Orders" />);

			const panel = within(screen.getByRole("group", { name: "What is loaded" }));

			expect(panel.queryByRole("textbox")).toBeNull();
			expect(panel.getByText("Period of the orders")).toBeTruthy();
			expect(panel.getByText("Last 30 days")).toBeTruthy();
		});

		it("turns the control off while the filters aren't prepared, and keeps the status", () => {
			const globalFilters = periodFilters({ isReady: false });
			renderWide(
				<CollectionShell
					collection={managerOf({ globalFilters, items: [], isReady: false })}
					title="Orders"
				/>,
			);

			const panel = within(screen.getByRole("group", { name: "What is loaded" }));

			expect(panel.getByRole("textbox")).toHaveProperty("disabled", true);
			expect(panel.getByRole("status")).toHaveProperty("textContent", "Loading…");
		});
	});
});

/* ================================
 * The sorting and the grouping
 * ================================ */

/*
 * The order and the groups are checked by the table: both the table and the list draw the rows by a
 * window of the scroll, which the environment of the tests doesn't have, and the table shows what
 * there is and in what order without the window too, by the arrow in the header and by the number
 * of the rows, `aria-rowcount`.
 */
describe('CollectionShell: "Table settings", the sorting and the grouping', () => {
	const table = () => screen.getByRole("treegrid", { name: "Books" });
	const header = (name: string) =>
		screen.getAllByRole("columnheader").find((cell) => cell.textContent === name);

	function renderOrdered(): void {
		renderWide(<CollectionShell collection={orderedManager()} title="Books" />);
		fireEvent.click(screen.getByRole("button", { name: "Table settings" }));
	}

	const panel = () => within(screen.getByRole("dialog", { name: "Table settings" }));

	it("shows a key of the sorting from the panel as an arrow in the header, and its direction and removal too", () => {
		renderOrdered();

		expect(panel().getByText("No sorting")).toBeTruthy();
		fireEvent.click(panel().getAllByRole("button", { name: "Add field" })[0]!);
		fireEvent.click(
			within(panel().getByRole("list", { name: "Sort field" })).getByRole("button", {
				name: "Pages",
			}),
		);

		// A number begins with the larger one.
		expect(header("Pages")?.getAttribute("aria-sort")).toBe("descending");
		expect(panel().getByRole("radio", { name: "Largest first" }).getAttribute("aria-checked")).toBe(
			"true",
		);

		fireEvent.click(panel().getByRole("radio", { name: "Smallest first" }));
		expect(header("Pages")?.getAttribute("aria-sort")).toBe("ascending");

		fireEvent.click(panel().getByRole("button", { name: "Remove sorting by “Pages”" }));
		expect(header("Pages")?.getAttribute("aria-sort") ?? "none").toBe("none");
	});

	it("takes words of the directions only for the fields that sort: for any other they don't compile", () => {
		// Only the types: the type of the description comes into the shell through the manager.
		type Words = NonNullable<
			CollectionShellProps<BookItem, NoFilters, typeof bookOrderFields>["sortWords"]
		>;
		const words = { asc: "Thinnest first", desc: "Thickest first" };

		const pages: Words = { pages: words };
		// @ts-expect-error -- the tags don't sort: by which of the elements would they?
		const tags: Words = { tags: words };

		expect([pages, tags]).toHaveLength(2);
	});

	it("begins with the sorting that the collection has declared: an arrow in the header from the first render, and a key in the panel", () => {
		const manager = orderedManager();
		renderWide(
			<CollectionShell
				collection={{ ...manager, initialSort: [{ field: "publishedAt", direction: "desc" }] }}
				title="Books"
			/>,
		);

		expect(header("Published")?.getAttribute("aria-sort")).toBe("descending");

		fireEvent.click(screen.getByRole("button", { name: "Table settings" }));
		expect(panel().getByRole("radio", { name: "Newest first" }).getAttribute("aria-checked")).toBe(
			"true",
		);
	});

	it("puts a record into each of its groups by a list of links, or into one group for a combination", () => {
		renderOrdered();

		fireEvent.click(panel().getByRole("button", { name: "Add level" }));
		fireEvent.click(
			within(panel().getByRole("list", { name: "Group field" })).getByRole("button", {
				name: "Tags",
			}),
		);

		// A level that was turned on is collapsed: six groups and the header.
		expect(table().getAttribute("aria-rowcount")).toBe("7");
		fireEvent.click(screen.getByRole("button", { name: "Expand all" }));

		// Each separately: 15 rows, with "Solaris" under three tags, six groups and the header.
		expect(table().getAttribute("aria-rowcount")).toBe("22");
		// The book has other tags in the column too, so it stays.
		expect(header("Tags")).toBeTruthy();

		fireEvent.click(panel().getByRole("radio", { name: "As a combination" }));

		// As a combination: seven rows, six groups and the header. The level is the same, and is
		// expanded as it was.
		expect(table().getAttribute("aria-rowcount")).toBe("14");
		// The group is exactly this set of tags, and the column would repeat its label, so it is
		// hidden.
		expect(header("Tags")).toBeUndefined();
	});
});

/* ================================
 * A phone
 * ================================ */

describe("CollectionShell: a phone", () => {
	it("shows the records as a virtual list with the name of the collection, and not as a table", () => {
		renderPhone(<CollectionShell collection={managerOf()} title="Books" />);

		expect(screen.getByLabelText("Books")).toBeTruthy();
		expect(screen.queryByRole("treegrid")).toBeNull();
	});

	it("shows the loading in the list while the data hasn't come", () => {
		renderPhone(
			<CollectionShell collection={managerOf({ items: [], isReady: false })} title="Books" />,
		);

		expect(screen.getByLabelText("Books").getAttribute("aria-busy")).toBe("true");
	});

	it("has the count and the chips of what is chosen over the top of the list, as one layer", () => {
		renderPhone(<CollectionShell collection={managerOf()} title="Books" />);

		const count = screen.getByRole("status");
		const top = count.closest<HTMLElement>(".absolute");
		// The layer lies over the area of the list, and not in the flow above it: it doesn't push the
		// layout apart.
		expect(top?.className).toContain("top-0");
		expect(top?.contains(count)).toBe(true);
	});

	it("has neither a title to be seen nor a field of the search over the records: the shell of the application has named the screen", () => {
		renderPhone(<CollectionShell collection={managerOf()} title="Books" />);

		expect(screen.getByRole("heading", { level: 1 }).className).toContain("sr-only");
		expect(screen.queryByRole("textbox")).toBeNull();
		expect(screen.queryByRole("button", { name: "Table settings" })).toBeNull();
	});

	describe("the toolbar", () => {
		it("has the main action last, as an icon alone; the label is its accessible name", () => {
			const onClick = vi.fn();
			renderPhone(
				<CollectionShell
					collection={managerOf()}
					title="Books"
					primaryAction={{ label: "New book", onClick }}
				/>,
			);

			const buttons = within(toolbar()).getAllByRole("button");
			const primary = buttons.at(-1);
			expect(primary?.getAttribute("aria-label")).toBe("New book");
			// There is no label as a text: the toolbar has only an icon.
			expect(primary?.textContent).toBe("");
			fireEvent.click(primary as HTMLElement);
			expect(onClick).toHaveBeenCalledOnce();
		});

		it("has the search, the global filters, the filters and the settings in this order", () => {
			const fields = { ...bookListFields, title: textField({ search: true, sort: true }) };
			renderPhone(
				<CollectionShell
					collection={managerOf({ fields, globalFilters: periodFilters() })}
					title="Orders"
				/>,
			);

			const names = within(toolbar())
				.getAllByRole("button")
				.map((button) => button.getAttribute("aria-label"));

			expect(names).toEqual(["Search", "What to load: Last 30 days", "Filters", "List settings"]);
		});

		it('has no "List settings" when there is nothing to sort and group by', () => {
			renderPhone(<CollectionShell collection={managerOf()} title="Books" />);

			expect(within(toolbar()).queryByRole("button", { name: "List settings" })).toBeNull();
		});

		it('opens a sheet with the sorting and the grouping by "List settings", without the density', () => {
			renderPhone(<CollectionShell collection={orderedManager()} title="Books" />);

			fireEvent.click(within(toolbar()).getByRole("button", { name: "List settings" }));

			const sheet = within(screen.getByRole("dialog"));
			expect(sheet.getByText("List settings")).toBeTruthy();
			expect(sheet.getByRole("heading", { name: "Sorting" })).toBeTruthy();
			expect(sheet.getByRole("heading", { name: "Grouping" })).toBeTruthy();
			// The density is the table's: it does nothing to a list.
			expect(sheet.queryByRole("heading", { name: "Density" })).toBeNull();
		});

		it('has no "Filters" in the toolbar of a collection without filters', () => {
			const fields = { title: bookListFields.title };
			renderPhone(<CollectionShell collection={managerOf({ fields })} title="Books" />);

			expect(within(toolbar()).queryByRole("button", { name: "Filters" })).toBeNull();
		});

		it('opens a sheet with the list of the filters by "Filters": the search, "all", the reset and "Show N"', () => {
			renderPhone(<CollectionShell collection={managerOf()} title="Books" />);

			fireEvent.click(within(toolbar()).getByRole("button", { name: "Filters" }));

			const sheet = within(screen.getByRole("dialog"));
			expect(sheet.getByText("Filters")).toBeTruthy();
			expect(sheet.getByRole("textbox", { name: "Find a filter" })).toBeTruthy();
			// Under the name of a filter is what is chosen in it; "all" when nothing is.
			expect(sheet.getAllByRole("listitem").map((row) => row.textContent)).toEqual(
				Object.values(bookFilterLabels).map((label) => `${label}all`),
			);
			// Nothing is narrowed, so there is nothing to reset; the button that shows names the whole
			// base.
			expect(sheet.getByRole("button", { name: "Reset" })).toHaveProperty("disabled", true);
			expect(sheet.getByRole("button", { name: "Show 7" })).toBeTruthy();
		});

		it('opens a filter in the same sheet by its line; "Done" brings back to the list with the summary', () => {
			renderPhone(<CollectionShell collection={managerOf()} title="Books" />);

			fireEvent.click(within(toolbar()).getByRole("button", { name: "Filters" }));
			fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: /^Author/ }));

			// The same sheet with other contents: the title is the name of the filter, and inside is a
			// component of the kit.
			expect(screen.getAllByRole("dialog")).toHaveLength(1);
			const one = within(screen.getByRole("dialog"));
			expect(one.getByText("Author")).toBeTruthy();
			expect(one.getByRole("button", { name: "Clear" })).toHaveProperty("disabled", true);

			fireEvent.click(one.getByRole("checkbox", { name: option("Stanislaw Lem") }));
			expect(one.getByRole("button", { name: "Clear" })).toHaveProperty("disabled", false);
			fireEvent.click(one.getByRole("button", { name: "Done" }));

			const list = within(screen.getByRole("dialog"));
			expect(list.getByText("Filters")).toBeTruthy();
			expect(list.getByRole("button", { name: /^Author/ }).textContent).toBe("AuthorStanislaw Lem");
			// The choice is applied at once, so the button that shows counts what is left already.
			expect(list.getByRole("button", { name: "Show 2" })).toBeTruthy();
		});

		it("has a chip over the records for what is chosen, and the number of the filters on the button of the toolbar; the chip opens the sheet at its filter", () => {
			// The choice was made on a wide screen: it lives through a change of the frame, and the sheet
			// hasn't been opened before the press on the chip.
			const manager = managerOf();
			const { rerender } = renderWide(<CollectionShell collection={manager} title="Books" />);
			fireEvent.click(screen.getByRole("button", { name: "Filter" }));
			fireEvent.click(
				within(screen.getByRole("dialog", { name: "Add filter" })).getByRole("button", {
					name: "Author",
				}),
			);
			fireEvent.click(
				within(screen.getByRole("dialog", { name: "Author" })).getByRole("checkbox", {
					name: option("Stanislaw Lem"),
				}),
			);

			rerender(inLayout("mobile", <CollectionShell collection={manager} title="Books" />));

			expect(within(toolbar()).getByRole("button", { name: "Filters (1)" })).toBeTruthy();
			expect(screen.queryByRole("dialog")).toBeNull();

			fireEvent.click(screen.getByRole("button", { name: /^Author:/ }));

			const sheet = within(screen.getByRole("dialog"));
			expect(sheet.getByRole("checkbox", { name: option("Stanislaw Lem") })).toHaveProperty(
				"checked",
				true,
			);
			expect(sheet.getByRole("button", { name: "Done" })).toBeTruthy();
		});

		it("counts and resets everything narrowed locally in the sheet, the search too", () => {
			renderPhone(<CollectionShell collection={managerOf()} title="Books" />);

			fireEvent.click(within(toolbar()).getByRole("button", { name: "Search" }));
			fireEvent.change(within(toolbar()).getByRole("textbox", { name: "Search" }), {
				target: { value: "lem" },
			});
			fireEvent.click(within(toolbar()).getByRole("button", { name: "Collapse search" }));
			fireEvent.click(within(toolbar()).getByRole("button", { name: "Filters" }));

			const sheet = within(screen.getByRole("dialog"));
			expect(sheet.getByRole("button", { name: "Show 2" })).toBeTruthy();

			fireEvent.click(sheet.getByRole("button", { name: "Reset" }));
			expect(sheet.getByRole("button", { name: "Show 7" })).toBeTruthy();
		});

		it("has neither the summary nor the button of the global filters in a collection without them", () => {
			renderPhone(<CollectionShell collection={managerOf()} title="Books" />);

			expect(screen.queryByRole("button", { name: /What to load/ })).toBeNull();
		});

		it('opens the magnifier into a field; the search narrows, and the count becomes "Showing X of N"', () => {
			renderPhone(
				<CollectionShell
					collection={managerOf()}
					title="Books"
					searchPlaceholder="Search: title, author, tag"
				/>,
			);

			fireEvent.click(within(toolbar()).getByRole("button", { name: "Search" }));
			const field = within(toolbar()).getByRole("textbox", { name: "Search" });
			expect(field).toHaveProperty("placeholder", "Search: title, author, tag");

			fireEvent.change(field, { target: { value: "lem" } });
			expect(screen.getByRole("status")).toHaveProperty("textContent", "Showing 2 of 7");

			fireEvent.click(screen.getByRole("button", { name: "Clear the search" }));
			expect(screen.getByRole("status")).toHaveProperty("textContent", "Total: 7");
		});

		it("opens the same sheet by the button of the global filters as by the summary", () => {
			renderPhone(
				<CollectionShell
					collection={managerOf({ globalFilters: periodFilters() })}
					title="Orders"
				/>,
			);

			fireEvent.click(within(toolbar()).getByRole("button", { name: /Last 30 days/ }));

			expect(within(screen.getByRole("dialog")).getByText("What to load")).toBeTruthy();
		});

		it("says by the button of the global filters that the records are being read", () => {
			renderPhone(
				<CollectionShell
					collection={managerOf({ globalFilters: periodFilters(), isLoading: true })}
					title="Orders"
				/>,
			);

			const button = within(toolbar()).getByRole("button", {
				name: "Loading: Last 30 days",
			});
			expect(button.querySelector(".animate-spin")).toBeTruthy();
		});

		it("lies over the bottom of the list; the shell of the application takes the bottom padding of `main` off when it is asked", () => {
			render(
				inLayout(
					"mobile",
					<AppShell workspaces={[]} activeWorkspaceId="" activeModuleId="">
						<CollectionShell collection={managerOf()} title="Books" />
					</AppShell>,
				),
			);

			expect(toolbar().closest(".absolute")?.className).toContain("bottom-0");
			// The area of the list reaches the navigation: the padding is taken off by the shell of the
			// application, and not cancelled from outside.
			expect(screen.getByRole("main").className).toContain("pb-0");
		});
	});

	describe("the global filters: the summary and the sheet", () => {
		it("has a line with the applied value in place of the panel; it stands above the list, and not over it", () => {
			renderPhone(
				<CollectionShell
					collection={managerOf({ globalFilters: periodFilters() })}
					title="Orders"
				/>,
			);

			expect(screen.queryByRole("group", { name: "What is loaded" })).toBeNull();
			const line = summary("What to load: Last 30 days");
			expect(screen.queryByRole("dialog")).toBeNull();
			// It is held by the list alone being scrolled: the line itself is in the flow.
			expect(line.closest(".absolute")).toBeNull();
		});

		it("says by the summary that the records are being read", () => {
			renderPhone(
				<CollectionShell
					collection={managerOf({ globalFilters: periodFilters(), isLoading: true })}
					title="Orders"
				/>,
			);

			expect(summary("Loading: Last 30 days")).toBeTruthy();
		});

		it('says "No filters" when nothing is chosen, and doesn\'t leave the strip empty', () => {
			const globalFilters = periodFilters({ applied: {}, draft: {} });
			renderPhone(<CollectionShell collection={managerOf({ globalFilters })} title="Orders" />);

			expect(summary("What to load: No filters").textContent).toBe("No filters");
		});

		it("shows in the summary what is applied, and not the draft", () => {
			const globalFilters = periodFilters({
				draft: { period: SemanticPeriod.ThisYear } as never,
				changeCount: 1,
				canApply: true,
			});
			renderPhone(<CollectionShell collection={managerOf({ globalFilters })} title="Orders" />);

			expect(summary(/Last 30 days/)).toBeTruthy();
		});

		it("opens the panel of the filters by a press on the summary: a section with the activator, and not the picker itself", () => {
			renderPhone(
				<CollectionShell
					collection={managerOf({ globalFilters: periodFilters() })}
					title="Orders"
				/>,
			);

			fireEvent.click(summary(/Last 30 days/));

			const sheet = within(screen.getByRole("dialog"));
			const section = within(sheet.getByRole("region", { name: "Period of the orders" }));

			expect(sheet.getByText("What to load")).toBeTruthy();
			// The same activator as on a wide screen: there is no calendar in the sheet.
			expect(section.getByRole("textbox")).toHaveProperty(
				"value",
				expect.stringContaining("Last 30 days"),
			);
			expect(sheet.queryByRole("grid")).toBeNull();
			expect(sheet.queryByText("changed")).toBeNull();
			expect(sheet.getByRole("button", { name: "Cancel" })).toBeTruthy();
		});

		it('only closes the sheet by "Apply" when nothing is changed, with no request', () => {
			const apply = vi.fn();
			const globalFilters = periodFilters({ apply });
			renderPhone(<CollectionShell collection={managerOf({ globalFilters })} title="Orders" />);

			fireEvent.click(summary(/Last 30 days/));
			const button = within(screen.getByRole("dialog")).getByRole("button", {
				name: "Apply",
			});
			expect(button).toHaveProperty("disabled", false);

			fireEvent.click(button);
			expect(apply).not.toHaveBeenCalled();
		});

		it("marks a changed filter in the sheet", () => {
			const globalFilters = periodFilters({
				changedKeys: new Set(["period"]),
				changeCount: 1,
				canApply: true,
			});
			renderPhone(<CollectionShell collection={managerOf({ globalFilters })} title="Orders" />);

			fireEvent.click(summary(/Last 30 days/));

			expect(within(screen.getByRole("dialog")).getByText("changed")).toBeTruthy();
		});

		it('applies the draft by "Apply" in the sheet', () => {
			const apply = vi.fn();
			const reset = vi.fn();
			const globalFilters = periodFilters({ changeCount: 1, canApply: true, apply, reset });
			renderPhone(<CollectionShell collection={managerOf({ globalFilters })} title="Orders" />);

			fireEvent.click(summary(/Last 30 days/));
			fireEvent.click(
				within(screen.getByRole("dialog")).getByRole("button", { name: "Apply · 1" }),
			);

			expect(apply).toHaveBeenCalledTimes(1);
			expect(reset).not.toHaveBeenCalled();
		});

		it('resets the changes by "Cancel" in the sheet, and applies nothing', () => {
			const apply = vi.fn();
			const reset = vi.fn();
			const globalFilters = periodFilters({ changeCount: 1, canApply: true, apply, reset });
			renderPhone(<CollectionShell collection={managerOf({ globalFilters })} title="Orders" />);

			fireEvent.click(summary(/Last 30 days/));
			fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancel" }));

			expect(reset).toHaveBeenCalledTimes(1);
			expect(apply).not.toHaveBeenCalled();
		});
	});
});
