// @vitest-environment happy-dom

import { act, cleanup, render } from "@testing-library/react";
import { useLayoutEffect } from "react";
import { afterEach, describe, expect, it } from "vitest";
// The public entry on purpose: a hook of a project has nothing but it.
import { useMutationRunner, useReadRunner, useResetOnKeyChange } from "../index.js";

/**
 * A method of one's own, as `packages/api-client/docs/methods.md` writes it: the data of one owner are
 * never drawn under another. `useEntity` holds that for its records, and here it holds for a reading of
 * a project.
 */
type Totals = Record<string, string>;
const NO_TOTALS: Totals = {};

function useTotals(companyId: string) {
	const totals = useReadRunner<Totals>(NO_TOTALS, "orders", "custom");
	const sending = useMutationRunner("orders");

	useResetOnKeyChange(companyId, () => {
		totals.reset();
		sending.reset();
	});

	return { totals, sending };
}

/** What a person sees at one time. */
interface Frame {
	companyId: string;
	sum: string | undefined;
	isLoaded: boolean;
	hasError: boolean;
}

const frames: Frame[] = [];
let current: ReturnType<typeof useTotals>;

function Screen({ companyId }: { companyId: string }): React.ReactElement {
	current = useTotals(companyId);
	const { totals, sending } = current;
	// It runs for the renders that reach the screen, and not for those that React throws away.
	useLayoutEffect(() => {
		frames.push({
			companyId,
			sum: totals.data.sum,
			isLoaded: totals.isLoaded,
			hasError: sending.error !== null,
		});
	});
	return <p>{totals.data.sum}</p>;
}

afterEach(() => {
	cleanup();
	frames.length = 0;
});

describe("a method of one's own when the owner changes", () => {
	it("no frame shows the data or the error of the former owner", async () => {
		const { rerender } = render(<Screen companyId="a" />);
		await act(async () => {
			await current.totals.run(async () => ({ sum: "a" }));
			await current.sending.run("update", () => Promise.reject(new Error("refused")));
		});
		expect(frames.at(-1)).toEqual({ companyId: "a", sum: "a", isLoaded: true, hasError: true });

		rerender(<Screen companyId="b" />);

		const drawnUnderB = frames.filter((frame) => frame.companyId === "b");
		expect(drawnUnderB.length).toBeGreaterThan(0);
		for (const frame of drawnUnderB) {
			expect(frame).toEqual({ companyId: "b", sum: undefined, isLoaded: false, hasError: false });
		}
	});

	it("an answer that comes late, for the former owner, is dropped", async () => {
		const { rerender } = render(<Screen companyId="a" />);
		let answer!: (totals: Totals) => void;
		let signal: AbortSignal | undefined;
		let reading: Promise<Totals | null> | undefined;
		act(() => {
			reading = current.totals.run((given) => {
				signal = given;
				return new Promise((resolve) => {
					answer = resolve;
				});
			});
		});

		rerender(<Screen companyId="b" />);
		await act(async () => {
			answer({ sum: "a" });
			expect(await reading).toBeNull();
		});

		expect(signal?.aborted).toBe(true);
		expect(current.totals.data).toBe(NO_TOTALS);
		expect(current.totals.isLoading).toBe(false);
	});
});
