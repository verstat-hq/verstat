// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Radio } from "./Radio.js";

/**
 * One press, one call of `onClick`.
 *
 * The test was written after a defect: the browser forwards a click on the label to the
 * `<input>`, the forwarded click bubbles back, and the handler was called twice.
 *
 * Here a second `click` on the input itself, in the same task, plays the forwarding: that
 * is how the handler on the label sees it. The forwarding of happy-dom itself comes in another
 * order than a browser's, so `clickLabel` does without it.
 */

afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

/**
 * A click on the text of the label, which happy-dom doesn't forward to the input.
 *
 * A browser forwards a click after its dispatch is over, so the handler gets the click on the
 * label first. happy-dom forwards it while it still bubbles, before it reaches the root, where
 * React listens: the handler would get the forwarded click first, and too late to cancel it.
 * happy-dom forwards only a `MouseEvent`, so this click is a plain `Event`.
 */
function clickLabel(): void {
	fireEvent(screen.getByText("Так"), new Event("click", { bubbles: true, cancelable: true }));
}

describe("Radio — a disabled option", () => {
	// The defect: the circle got its opacity twice — its own and the label's.
	it("is dimmed once, on the label, not on the circle", () => {
		const { container } = render(<Radio label="Так" disabled onChange={() => {}} />);

		const dimmed = [...container.querySelectorAll("*")].filter((node) =>
			node.classList.contains("opacity-40"),
		);
		expect(dimmed).toHaveLength(1);
		expect(dimmed[0]?.tagName).toBe("LABEL");
	});
});

describe("Radio — onClick", () => {
	it("a click on the label, forwarded to the input, calls the handler once", () => {
		const onClick = vi.fn();
		render(<Radio label="Так" onClick={onClick} onChange={() => {}} />);

		clickLabel();
		fireEvent.click(screen.getByRole("radio"));

		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it("a press from the keyboard comes to the input and reaches the handler", () => {
		const onClick = vi.fn();
		render(<Radio label="Так" onClick={onClick} onChange={() => {}} />);

		fireEvent.click(screen.getByRole("radio"));

		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it("a cancelled click waits for no forwarding: the next click on the input is a new one", () => {
		const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
		render(<Radio label="Так" onClick={onClick} onChange={() => {}} />);

		clickLabel();
		fireEvent.click(screen.getByRole("radio"));

		expect(onClick).toHaveBeenCalledTimes(2);
	});

	it("the mark of a forwarding lives until the end of the task: a later click on the input is not lost", () => {
		vi.useFakeTimers();
		const onClick = vi.fn();
		render(<Radio label="Так" onClick={onClick} onChange={() => {}} />);

		clickLabel();
		vi.runAllTimers();
		fireEvent.click(screen.getByRole("radio"));

		expect(onClick).toHaveBeenCalledTimes(2);
	});
});
