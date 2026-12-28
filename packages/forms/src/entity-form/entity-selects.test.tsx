// @vitest-environment happy-dom
import { cleanup, render, renderHook, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { EntitySelectProps } from "../entity-select/index.js";
import { type EntitySelectRegistry, FormsProvider, useEntitySelect } from "./entity-selects.js";

// `FormsProvider` is the one place where the name of a collection becomes a component. The compiler
// doesn't see a select that was forgotten: the map is partial.

afterEach(cleanup);

/** A select with parameters of its list, as a product has it. */
function CustomerSelect({ query }: EntitySelectProps<{ status: string }>) {
	return <span>customer {query?.status}</span>;
}
const ServiceSelect = () => <span>service</span>;

function Probe() {
	const Select = useEntitySelect("customers");
	return <Select />;
}

function wrapperWith(selects: EntitySelectRegistry) {
	return ({ children }: { children: React.ReactNode }) => (
		<FormsProvider selects={selects}>{children}</FormsProvider>
	);
}

describe("FormsProvider", () => {
	it("gives the select of a collection; one with a query of its own goes in without a cast", () => {
		const wrapper = wrapperWith({ customers: CustomerSelect, services: ServiceSelect });

		expect(renderHook(() => useEntitySelect("customers"), { wrapper }).result.current).toBe(
			CustomerSelect,
		);
	});

	it("keeps two trees with maps of their own apart", () => {
		render(
			<>
				<FormsProvider selects={{ customers: CustomerSelect }}>
					<Probe />
				</FormsProvider>
				<FormsProvider selects={{ customers: ServiceSelect }}>
					<Probe />
				</FormsProvider>
			</>,
		);

		expect(screen.getByText("customer")).toBeDefined();
		expect(screen.getByText("service")).toBeDefined();
	});

	it("names the collection that has no select, and the place to add it", () => {
		const silence = vi.spyOn(console, "error").mockImplementation(() => {});

		expect(() =>
			renderHook(() => useEntitySelect("services"), {
				wrapper: wrapperWith({ customers: CustomerSelect }),
			}),
		).toThrow(/services.*FormsProvider/s);
		silence.mockRestore();
	});
});
