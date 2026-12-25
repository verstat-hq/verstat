// @vitest-environment happy-dom

import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { DataKeyProvider, useDataKey } from "./data-key.js";

describe("the key of the owners of the data", () => {
	it("nested providers add up: when any of them changes, the whole key does", () => {
		const current = { outer: "anna", inner: "a" };
		const { result, rerender } = renderHook(() => useDataKey(), {
			wrapper: ({ children }: { children: ReactNode }) => (
				<DataKeyProvider value={current.outer}>
					<DataKeyProvider value={current.inner}>{children}</DataKeyProvider>
				</DataKeyProvider>
			),
		});
		const seen = new Set([result.current]);

		current.inner = "b";
		rerender();
		seen.add(result.current);
		current.outer = "boris";
		rerender();
		seen.add(result.current);

		expect(seen.size).toBe(3);
	});
});
