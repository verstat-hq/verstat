// @vitest-environment happy-dom
import { act, cleanup, render, screen } from "@testing-library/react";
import { EnvironmentProvider } from "@verstat/ui";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { setupTestI18n } from "../test/i18n.js";
import { bookOrderBuild, bookOrderFields, groupTexts } from "./fixtures.js";
import type { GroupFieldItem } from "./items.js";
import { OrderingPanel } from "./OrderingPanel.js";
import { GroupMode } from "./types.js";
import { type Ordering, useOrdering } from "./use-ordering.js";

beforeAll(() => void setupTestI18n());
afterEach(cleanup);

const { items, groupIndex } = bookOrderBuild();
const groupItems: GroupFieldItem[] = [{ field: "author", label: "Author", multi: false }];

let ordering: Ordering<(typeof items)[number]> | undefined;

function Panel() {
	ordering = useOrdering({ items, passed: null, groupIndex }, bookOrderFields, "en", groupTexts);
	return (
		<EnvironmentProvider>
			<OrderingPanel
				ordering={ordering}
				sortItems={[]}
				groupItems={groupItems}
				groupDisplay={{ value: "rows", onChange: () => {} }}
			/>
		</EnvironmentProvider>
	);
}
describe("the settings of a table", () => {
	it("ask where the name of a group stands only while there are groups", () => {
		render(<Panel />);
		const section = () => screen.queryByRole("region", { name: "Name of the group" });
		expect(section()).toBeNull();

		act(() => ordering?.setLevels([{ field: "author", mode: GroupMode.Each }]));
		expect(section()).toBeTruthy();
		expect(screen.getByText("On a line of its own")).toBeTruthy();
		expect(screen.getByText("In a column on the left")).toBeTruthy();

		act(() => ordering?.setLevels([]));
		expect(section()).toBeNull();
	});
});
