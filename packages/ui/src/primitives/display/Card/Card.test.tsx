// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createPortal } from "react-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Card } from "./index.js";

/**
 * A clickable card with controls of its own.
 *
 * Written after a defect: the card was itself a button around its content, so a click on a button
 * inside clicked the card too, and `Enter` on that button clicked only the card.
 */

afterEach(cleanup);

function setup() {
	const onOpen = vi.fn();
	const onSave = vi.fn();
	render(
		<Card interactive onClick={onOpen} data-testid="card">
			<Card.Header title="Quarterly report" subtitle="Updated today" />
			<Card.Content>Next review in July</Card.Content>
			<Card.Footer>
				<button type="button" onClick={onSave}>
					Save
				</button>
				<a href="#details">Report details</a>
			</Card.Footer>
		</Card>,
	);
	return { onOpen, onSave };
}

describe("a clickable card", () => {
	it("is pressed anywhere on it", () => {
		const { onOpen } = setup();

		fireEvent.click(screen.getByText("Next review in July"));
		fireEvent.click(screen.getByText("Quarterly report"));
		fireEvent.click(screen.getByTestId("card"));
		expect(onOpen).toHaveBeenCalledTimes(3);
	});

	it("isn't pressed by a button or a link inside", () => {
		const { onOpen, onSave } = setup();

		fireEvent.click(screen.getByRole("button", { name: "Save" }));
		fireEvent.click(screen.getByRole("link", { name: "Report details" }));
		expect(onSave).toHaveBeenCalledOnce();
		expect(onOpen).not.toHaveBeenCalled();
	});

	it("isn't pressed by what a control inside opened outside of it", () => {
		const onOpen = vi.fn();
		render(
			<Card interactive onClick={onOpen}>
				{createPortal(<span>Delete</span>, document.body)}
			</Card>,
		);

		fireEvent.click(screen.getByText("Delete"));
		expect(onOpen).not.toHaveBeenCalled();
	});

	it("isn't pressed by selecting its text with the mouse, and is by its button all the same", () => {
		const { onOpen } = setup();
		const text = screen.getByText("Next review in July");
		document.getSelection()?.selectAllChildren(text);

		fireEvent.click(text);
		expect(onOpen).not.toHaveBeenCalled();
		fireEvent.click(screen.getByRole("button", { name: "Quarterly report" }));
		expect(onOpen).toHaveBeenCalledOnce();

		// The text is still selected when it is clicked again: that is a press.
		fireEvent.pointerDown(text);
		fireEvent.click(text);
		expect(onOpen).toHaveBeenCalledTimes(2);
		document.getSelection()?.removeAllRanges();
	});

	it("has a button of its own, named by the title, beside the ones inside and not around them", () => {
		const { onOpen } = setup();
		const button = screen.getByRole("button", { name: "Quarterly report" });

		expect(button.contains(screen.getByRole("button", { name: "Save" }))).toBe(false);
		fireEvent.click(button);
		expect(onOpen).toHaveBeenCalledOnce();
	});

	it("leaves the keyboard of a button inside to that button", () => {
		setup();

		// `fireEvent` answers `false` when somebody prevented the event: the card used to, and the
		// button inside was never clicked.
		expect(fireEvent.keyDown(screen.getByRole("button", { name: "Save" }), { key: "Enter" })).toBe(
			true,
		);
	});

	it("is named by its content without a title, and by the label it is given", () => {
		render(
			<>
				<Card interactive>Bare content</Card>
				<Card interactive aria-label="Open the report" aria-haspopup="dialog">
					<Card.Header title="Report" />
				</Card>
			</>,
		);

		expect(screen.getByRole("button", { name: /Bare content/ })).toBeTruthy();
		const labelled = screen.getByRole("button", { name: "Open the report" });
		expect(labelled.getAttribute("aria-haspopup")).toBe("dialog");
		expect(labelled.parentElement?.hasAttribute("aria-label")).toBe(false);
	});

	it("follows its title as it comes and goes", () => {
		const view = (title?: string) => (
			<Card interactive>
				<Card.Header title={title} />
				Content
			</Card>
		);
		const { rerender } = render(view());
		expect(screen.getByRole("button", { name: "Content" })).toBeTruthy();
		rerender(view("Title"));
		expect(screen.getByRole("button", { name: "Title" })).toBeTruthy();
		rerender(view());
		expect(screen.getByRole("button", { name: "Content" })).toBeTruthy();
	});

	it("is the child itself with asChild", () => {
		render(
			<Card interactive asChild>
				<a href="#report">Report</a>
			</Card>,
		);

		const link = screen.getByRole("link", { name: "Report" });
		expect(link.dataset.press).toBe("card");
		expect(screen.queryByRole("button")).toBeNull();
	});
});

describe("a plain card", () => {
	it("is no button, and answers nothing", () => {
		render(
			<Card data-testid="card">
				<Card.Header title="Report" />
			</Card>,
		);

		expect(screen.queryByRole("button")).toBeNull();
		expect(screen.getByTestId("card").hasAttribute("data-press")).toBe(false);
	});
});

describe("Card in a window", () => {
	// By this mark a window becomes the ground of the panels in it: white on white they wouldn't be seen.
	it("only an elevated one says that it is a panel", () => {
		render(
			<>
				<Card data-testid="default" />
				<Card variant="outlined" data-testid="outlined" />
				<Card variant="filled" data-testid="filled" />
			</>,
		);

		expect(screen.getByTestId("default").hasAttribute("data-panel")).toBe(true);
		expect(screen.getByTestId("outlined").hasAttribute("data-panel")).toBe(false);
		expect(screen.getByTestId("filled").hasAttribute("data-panel")).toBe(false);
	});
});

describe("Card.Media", () => {
	it("draws what lies over the picture", () => {
		render(
			<Card.Media src="/photo.jpg" alt="A kitchen" height={120} data-testid="media">
				<span>New</span>
			</Card.Media>,
		);

		const media = screen.getByTestId("media");
		expect(media.contains(screen.getByText("New"))).toBe(true);
		expect(media.contains(screen.getByRole("img", { name: "A kitchen" }))).toBe(true);
		expect(media.style.height).toBe("120px");
	});

	it("without a picture holds what it is given, as high as it is, unless a height is set", () => {
		render(
			<>
				<Card.Media data-testid="own">
					<canvas />
				</Card.Media>
				<Card.Media data-testid="set" height="8rem">
					<canvas />
				</Card.Media>
				<Card.Media data-testid="photo" src="/photo.jpg" />
			</>,
		);

		expect(screen.getByTestId("own").querySelector("canvas")).toBeTruthy();
		expect(screen.getByTestId("own").style.height).toBe("");
		expect(screen.getByTestId("set").style.height).toBe("8rem");
		expect(screen.getByTestId("photo").style.height).toBe("200px");
	});
});
