// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { EnvironmentProvider } from "@verstat/ui";
import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { bookFilterLabels, bookListFields, buildBookList } from "./local-filters/fixtures.js";
import { localFilterItemsOf, localFilterOptionsOf } from "./local-filters/items.js";
import { LocalFilterBar } from "./local-filters/LocalFilterBar.js";
import { LocalFilterType } from "./local-filters/types/define.js";
import { useLocalFilters } from "./local-filters/use-local-filters.js";
import type { GroupFieldItem, SortFieldItem } from "./ordering/items.js";
import { OrderingGroupSection } from "./ordering/OrderingGroupSection.js";
import { OrderingSortSection } from "./ordering/OrderingSortSection.js";
import type { GroupLevel, SortKey } from "./ordering/types.js";
import { setupTestI18n } from "./test/i18n.js";

/**
 * The keyboard keeps its place in a list whose lines are taken off: the button that was pressed goes
 * away with its line, and the browser would drop the focus to the top of the page.
 */

beforeAll(() => void setupTestI18n());
afterEach(cleanup);

const button = (name: string) => screen.getByRole("button", { name });
/** By the keyboard: the button has the focus when it is pressed. */
function press(name: string) {
	button(name).focus();
	fireEvent.click(button(name));
}

const { items: books, facets } = buildBookList();
const items = localFilterItemsOf(bookListFields, bookFilterLabels);
const words = { language: "en", yes: "Yes", no: "No", empty: "Not specified" };
const options = localFilterOptionsOf(bookListFields, facets, words);

function Bar() {
	const filters = useLocalFilters(books, bookListFields, facets);
	const choose = () => {
		for (const field of ["author", "publisher", "tags"]) {
			const key = options[field]?.[0]?.key;
			if (key) filters.setValue(field, { type: LocalFilterType.AnyOf, keys: [key] });
		}
	};
	return (
		<EnvironmentProvider>
			<button type="button" onClick={choose}>
				choose
			</button>
			<LocalFilterBar filters={filters} items={items} options={options} />
		</EnvironmentProvider>
	);
}

describe("the chips of the filters", () => {
	it("give the focus to the cross of the next one, then of the last one, then to the button of the filters", () => {
		render(<Bar />);
		fireEvent.click(button("choose"));

		press("Remove filter “Author”");
		expect(document.activeElement).toBe(button("Remove filter “Publisher”"));

		press("Remove filter “Tags”");
		expect(document.activeElement).toBe(button("Remove filter “Publisher”"));

		press("Remove filter “Publisher”");
		expect(document.activeElement).toBe(button("Filter"));
	});

	it("don't take the focus when it was elsewhere", () => {
		render(<Bar />);
		fireEvent.click(button("choose"));
		const search = screen.getByRole("textbox");
		search.focus();

		fireEvent.click(button("Remove filter “Author”"));
		expect(document.activeElement).toBe(search);
	});
});

const sortItems: SortFieldItem[] = [
	{ field: "title", label: "Title", first: "asc", words: { asc: "A → Z", desc: "Z → A" } },
	{ field: "pages", label: "Pages", first: "desc", words: { asc: "Few", desc: "Many" } },
];
const groupItems: GroupFieldItem[] = [
	{ field: "author", label: "Author", multi: false },
	{ field: "tags", label: "Tags", multi: true },
];

function Sorting({ start }: { start: readonly SortKey[] }) {
	const [sorts, setSorts] = useState(start);
	return <OrderingSortSection sorts={sorts} onChange={setSorts} items={sortItems} />;
}
function Grouping({ start }: { start: readonly GroupLevel[] }) {
	const [levels, setLevels] = useState(start);
	return <OrderingGroupSection levels={levels} onChange={setLevels} items={groupItems} />;
}

describe("the lines of the settings", () => {
	it("give the focus to the neighbour, and then to the button that adds", () => {
		render(
			<Sorting
				start={[
					{ field: "title", direction: "asc" },
					{ field: "pages", direction: "desc" },
				]}
			/>,
		);
		press("Remove sorting by “Title”");
		expect(document.activeElement).toBe(button("Remove sorting by “Pages”"));

		press("Remove sorting by “Pages”");
		expect(document.activeElement).toBe(button("Add field"));
	});

	it("give it back to the button after an addition, and to the new line when there is nothing left to add", () => {
		render(<Grouping start={[]} />);

		press("Add level");
		press("Author");
		expect(document.activeElement).toBe(button("Add level"));

		press("Add level");
		press("Tags");
		expect(screen.queryByRole("button", { name: "Add level" })).toBeNull();
		expect(document.activeElement).toBe(button("Remove level “Tags”"));
	});
});
