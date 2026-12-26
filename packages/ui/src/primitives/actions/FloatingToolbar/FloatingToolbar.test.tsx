// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { ArrowLeft, Download, Plus, SlidersHorizontal, Tag, X } from "lucide-react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { uiLocales } from "../../../locales/index.js";
import { FloatingToolbar } from "./FloatingToolbar.js";
import type { ToolbarPrimaryAction } from "./types.js";

beforeEach(() => {
	setupI18n({
		supportedLngs: [AppLanguage.Uk, AppLanguage.En],
		defaultLng: AppLanguage.Uk,
		fallbackLng: AppLanguage.Uk,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
});

afterEach(cleanup);

/** The buttons of the panel itself, in order — without the ⋯ popover, which goes into a portal. */
function toolbarButtons(): HTMLElement[] {
	return within(screen.getByRole("toolbar")).getAllByRole("button");
}

describe("FloatingToolbar — the bottom it sticks to", () => {
	const PROPS = { primaryAction: { label: "Книга", onClick: vi.fn() } };
	/** The outer layer, which holds the place. */
	const layer = () => screen.getByRole("toolbar").parentElement as HTMLElement;

	it("that of the page is the top of the shell's navigation, whose height the shell gives", () => {
		render(
			<main>
				<FloatingToolbar {...PROPS} />
			</main>,
		);

		expect(layer().className).toContain("bottom-[var(--app-shell-bottom,0px)]");
	});

	it.each(["auto", "scroll", "hidden"] as const)(
		"that of a container with overflow-y: %s is its own edge: the navigation doesn't cover it",
		(overflowY) => {
			render(
				<main>
					<div style={{ overflowY }}>
						<FloatingToolbar {...PROPS} />
					</div>
				</main>,
			);

			expect(layer().className).toContain("bottom-0");
			expect(layer().className).not.toContain("--app-shell-bottom");
		},
	);

	it("follows a container that begins to scroll", () => {
		const list = (scrolls: boolean) => (
			<div style={scrolls ? { overflowY: "auto" } : undefined}>
				<FloatingToolbar {...PROPS} />
			</div>
		);
		const { rerender } = render(list(false));
		expect(layer().className).toContain("--app-shell-bottom");

		rerender(list(true));
		expect(layer().className).not.toContain("--app-shell-bottom");
	});
});

describe("FloatingToolbar — what is drawn", () => {
	it("nothing given — nothing drawn", () => {
		const { container } = render(<FloatingToolbar />);
		expect(container.innerHTML).toBe("");
	});

	it("the order of the places is fixed: back, state, magnifier, actions, ⋯, primary", () => {
		render(
			<FloatingToolbar
				primaryAction={{ label: "Видати", onClick: vi.fn() }}
				hiddenActions={[{ label: "Списати", onClick: vi.fn() }]}
				actions={[{ label: "Фільтри", icon: SlidersHorizontal, onClick: vi.fn() }]}
				onSearch={vi.fn()}
				status="5 з 18"
				leadingAction={{ label: "До списку", icon: ArrowLeft, onClick: vi.fn() }}
			/>,
		);

		expect(toolbarButtons().map((b) => b.getAttribute("aria-label") ?? b.textContent)).toEqual([
			"До списку",
			"Пошук",
			"Фільтри",
			"Ще",
			"Видати",
		]);
		const toolbar = screen.getByRole("toolbar");
		const status = within(toolbar).getByRole("status");
		expect(status.textContent).toBe("5 з 18");
		// The state stands between "back" and the magnifier.
		const order = [...toolbar.querySelectorAll("button, [role='status']")];
		expect(order.indexOf(status)).toBe(1);
	});

	it("the label of the panel comes from the dictionary by default, and is its own when given", () => {
		const { rerender } = render(<FloatingToolbar onSearch={vi.fn()} />);
		expect(screen.getByRole("toolbar").getAttribute("aria-label")).toBe("Дії");
		rerender(<FloatingToolbar onSearch={vi.fn()} label="Дії з книгами" />);
		expect(screen.getByRole("toolbar").getAttribute("aria-label")).toBe("Дії з книгами");
	});

	it("a badge is a number on the button and in its name; zero isn't shown", () => {
		const { rerender } = render(
			<FloatingToolbar
				actions={[{ label: "Фільтри", icon: SlidersHorizontal, onClick: vi.fn(), badge: 2 }]}
			/>,
		);
		expect(screen.getByRole("button", { name: "Фільтри (2)" })).toBeTruthy();
		expect(screen.getByRole("toolbar").textContent).toContain("2");

		rerender(
			<FloatingToolbar
				actions={[{ label: "Фільтри", icon: SlidersHorizontal, onClick: vi.fn(), badge: 0 }]}
			/>,
		);
		expect(screen.getByRole("button", { name: "Фільтри" })).toBeTruthy();
		expect(screen.getByRole("toolbar").textContent).toBe("");
	});

	it("a disabled action doesn't call its callback", () => {
		const onClick = vi.fn();
		render(
			<FloatingToolbar actions={[{ label: "Експорт", icon: Download, onClick, disabled: true }]} />,
		);
		fireEvent.click(screen.getByRole("button", { name: "Експорт" }));
		expect(onClick).not.toHaveBeenCalled();
	});
});

describe("FloatingToolbar — the edges and the middle", () => {
	it("back and the primary action are at the edges, the rest in the scrolling middle", () => {
		render(
			<FloatingToolbar
				leadingAction={{ label: "До списку", icon: ArrowLeft, onClick: vi.fn() }}
				status="5 з 18"
				onSearch={vi.fn()}
				actions={[{ label: "Фільтри", icon: SlidersHorizontal, onClick: vi.fn() }]}
				hiddenActions={[{ label: "Списати", onClick: vi.fn() }]}
				primaryAction={{ label: "Видати", onClick: vi.fn() }}
			/>,
		);
		const toolbar = screen.getByRole("toolbar");
		const middle = within(toolbar).getByRole("status").parentElement as HTMLElement;

		expect(middle.className).toContain("overflow-x-auto");
		expect(middle.parentElement).toBe(toolbar);
		for (const name of ["Пошук", "Фільтри", "Ще"]) {
			expect(middle.contains(screen.getByRole("button", { name }))).toBe(true);
		}
		for (const name of ["До списку", "Видати"]) {
			const edge = screen.getByRole("button", { name });
			expect(middle.contains(edge)).toBe(false);
			expect(toolbar.contains(edge)).toBe(true);
		}
	});

	it("without a middle there is no scrolling block", () => {
		render(
			<FloatingToolbar
				leadingAction={{ label: "До списку", icon: ArrowLeft, onClick: vi.fn() }}
				primaryAction={{ label: "Видати", onClick: vi.fn() }}
			/>,
		);
		expect(screen.getByRole("toolbar").querySelector(".overflow-x-auto")).toBeNull();
	});
});

describe("FloatingToolbar — the primary action", () => {
	it("by default its label is visible on the button", () => {
		render(<FloatingToolbar primaryAction={{ label: "Книга", icon: Plus, onClick: vi.fn() }} />);
		expect(screen.getByRole("button", { name: "Книга" }).textContent).toBe("Книга");
	});

	it("iconOnly hides the label from the button but keeps it as the accessible name", () => {
		const onClick = vi.fn();
		render(
			<FloatingToolbar primaryAction={{ label: "Книга", icon: Plus, onClick, iconOnly: true }} />,
		);
		const button = screen.getByRole("button", { name: "Книга" });
		expect(button.textContent).toBe("");
		expect(button.getAttribute("title")).toBe("Книга");
		fireEvent.click(button);
		expect(onClick).toHaveBeenCalledOnce();
	});

	it("iconOnly without an icon doesn't compile: the button would be empty", () => {
		// @ts-expect-error — with iconOnly the icon is required
		const broken: ToolbarPrimaryAction = { label: "Книга", onClick: vi.fn(), iconOnly: true };
		expect(broken.iconOnly).toBe(true);
	});
});

describe("FloatingToolbar — search", () => {
	it("the magnifier is there only when onSearch is given", () => {
		const { rerender } = render(<FloatingToolbar status="Вибрано 3" />);
		expect(screen.queryByRole("button", { name: "Пошук" })).toBeNull();
		rerender(<FloatingToolbar status="Вибрано 3" onSearch={vi.fn()} />);
		expect(screen.getByRole("button", { name: "Пошук" })).toBeTruthy();
	});

	it("a non-empty text is named by the magnifier, though the field is collapsed", () => {
		render(<FloatingToolbar onSearch={vi.fn()} searchValue="лем" />);
		expect(screen.getByRole("button", { name: "Пошук: «лем»" })).toBeTruthy();
		expect(screen.queryByRole("textbox")).toBeNull();
	});

	it("the magnifier expands the field across the panel and puts the cursor in it", () => {
		render(
			<FloatingToolbar
				onSearch={vi.fn()}
				actions={[{ label: "Фільтри", icon: SlidersHorizontal, onClick: vi.fn() }]}
				primaryAction={{ label: "Книга", onClick: vi.fn() }}
			/>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Пошук" }));

		const field = screen.getByRole("textbox", { name: "Пошук" });
		expect(document.activeElement).toBe(field);
		expect(screen.queryByRole("button", { name: "Фільтри" })).toBeNull();
		expect(screen.queryByRole("button", { name: "Книга" })).toBeNull();
	});

	it("the placeholder of the field is the given one, and without it the common one of the dictionary", () => {
		const { rerender } = render(<FloatingToolbar onSearch={vi.fn()} />);
		fireEvent.click(screen.getByRole("button", { name: "Пошук" }));
		const common = screen.getByRole("textbox").getAttribute("placeholder");
		expect(common).toBeTruthy();

		rerender(<FloatingToolbar onSearch={vi.fn()} searchPlaceholder="Номер, клієнт, товар" />);
		expect(screen.getByRole("textbox").getAttribute("placeholder")).toBe("Номер, клієнт, товар");
	});

	it("every change of the string goes to onSearch", () => {
		const onSearch = vi.fn();
		render(<FloatingToolbar onSearch={onSearch} />);
		fireEvent.click(screen.getByRole("button", { name: "Пошук" }));
		fireEvent.change(screen.getByRole("textbox"), { target: { value: "лем" } });
		expect(onSearch).toHaveBeenLastCalledWith("лем");
	});

	it("the arrow collapses the field without touching the text, and returns the focus to the magnifier", () => {
		const onSearch = vi.fn();
		render(<FloatingToolbar onSearch={onSearch} searchValue="лем" />);
		fireEvent.click(screen.getByRole("button", { name: "Пошук: «лем»" }));
		fireEvent.click(screen.getByRole("button", { name: "Згорнути пошук" }));

		expect(screen.queryByRole("textbox")).toBeNull();
		expect(onSearch).not.toHaveBeenCalled();
		expect(document.activeElement).toBe(screen.getByRole("button", { name: "Пошук: «лем»" }));
	});

	it("Escape in the field collapses it without touching the text", () => {
		const onSearch = vi.fn();
		render(<FloatingToolbar onSearch={onSearch} searchValue="лем" />);
		fireEvent.click(screen.getByRole("button", { name: "Пошук: «лем»" }));
		fireEvent.keyDown(screen.getByRole("textbox"), { key: "Escape" });

		expect(screen.queryByRole("textbox")).toBeNull();
		expect(onSearch).not.toHaveBeenCalled();
	});

	it("the cross in the field clears the text through the same onSearch, with an empty string", () => {
		const onSearch = vi.fn();
		render(<FloatingToolbar onSearch={onSearch} searchValue="лем" />);
		fireEvent.click(screen.getByRole("button", { name: "Пошук: «лем»" }));
		fireEvent.click(screen.getByTitle("Очистити поле"));

		expect(onSearch).toHaveBeenCalledWith("");
		// There is no separate cross next to the field — only the one inside it.
		expect(screen.getAllByRole("button").map((b) => b.getAttribute("aria-label"))).not.toContain(
			"Очистити",
		);
	});
});

describe("FloatingToolbar — the ⋯ menu", () => {
	it("empty hiddenActions — no ⋯ button", () => {
		render(<FloatingToolbar onSearch={vi.fn()} hiddenActions={[]} />);
		expect(screen.queryByRole("button", { name: "Ще" })).toBeNull();
	});

	it("the menu shows the hidden actions; a choice calls its callback and closes the menu", () => {
		const onTag = vi.fn();
		render(
			<FloatingToolbar
				status="Вибрано 3"
				hiddenActions={[
					{ label: "Додати тег", icon: Tag, onClick: onTag },
					{ label: "Списати", onClick: vi.fn() },
				]}
			/>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Ще" }));
		expect(screen.getByRole("menuitem", { name: "Списати" })).toBeTruthy();

		fireEvent.click(screen.getByRole("menuitem", { name: "Додати тег" }));
		expect(onTag).toHaveBeenCalledOnce();
		expect(screen.queryByRole("menuitem", { name: "Списати" })).toBeNull();
	});
});

describe("FloatingToolbar — keyboard", () => {
	function renderRow(): void {
		render(
			<FloatingToolbar
				leadingAction={{ label: "Зняти вибір", icon: X, onClick: vi.fn() }}
				status="Вибрано 3"
				actions={[
					{ label: "Експорт", icon: Download, onClick: vi.fn() },
					{ label: "Тег", icon: Tag, onClick: vi.fn(), disabled: true },
				]}
				hiddenActions={[{ label: "Списати", onClick: vi.fn() }]}
				primaryAction={{ label: "Видати", onClick: vi.fn() }}
			/>,
		);
	}

	it("one Tab stop for the whole panel", () => {
		renderRow();
		const stops = toolbarButtons().filter((b) => b.tabIndex === 0);
		expect(stops.map((b) => b.getAttribute("aria-label"))).toEqual(["Зняти вибір"]);
	});

	it("the arrows, Home and End move the focus and skip what is disabled", () => {
		renderRow();
		const first = screen.getByRole("button", { name: "Зняти вибір" });
		first.focus();

		fireEvent.keyDown(first, { key: "ArrowRight" });
		expect(document.activeElement?.getAttribute("aria-label")).toBe("Експорт");

		fireEvent.keyDown(document.activeElement as Element, { key: "ArrowRight" });
		expect(document.activeElement?.getAttribute("aria-label")).toBe("Ще");

		fireEvent.keyDown(document.activeElement as Element, { key: "End" });
		expect(document.activeElement?.textContent).toBe("Видати");

		fireEvent.keyDown(document.activeElement as Element, { key: "Home" });
		expect(document.activeElement).toBe(first);
	});

	it("the Tab stop moves to where the focus was", () => {
		renderRow();
		const exportButton = screen.getByRole("button", { name: "Експорт" });
		act(() => exportButton.focus());
		const stops = toolbarButtons().filter((b) => b.tabIndex === 0);
		expect(stops.map((b) => b.getAttribute("aria-label"))).toEqual(["Експорт"]);
	});
});

describe("FloatingToolbar — a disabled action that says why", () => {
	const REASON = "Немає жодної книги";
	const books = vi.fn();
	const lend = vi.fn();
	const show = () =>
		render(
			<FloatingToolbar
				actions={[
					{ label: "Фільтри", icon: SlidersHorizontal, onClick: vi.fn() },
					{ label: "Експорт", icon: Download, onClick: books, disabled: REASON },
				]}
				hiddenActions={[{ label: "Тег", icon: Tag, onClick: vi.fn(), disabled: REASON }]}
				primaryAction={{ label: "Видати", onClick: lend, disabled: REASON }}
			/>,
		);

	it("is reached by the arrows, and its reason is read there", async () => {
		show();
		const [filters, exportAll] = toolbarButtons() as [HTMLElement, HTMLElement];
		act(() => filters.focus());
		act(() => void fireEvent.keyDown(filters, { key: "ArrowRight" }));

		expect(document.activeElement).toBe(exportAll);
		expect(exportAll.getAttribute("aria-disabled")).toBe("true");
		expect((await screen.findByRole("tooltip")).textContent).toBe(REASON);
		expect(toolbarButtons().filter((button) => button.tabIndex === 0)).toEqual([exportAll]);
	});

	it.each([
		["Експорт", books],
		["Видати", lend],
	])("says it by a press too, and does nothing: %s", async (name, onClick) => {
		show();
		fireEvent.click(screen.getByRole("button", { name }));

		expect((await screen.findByRole("tooltip")).textContent).toBe(REASON);
		expect(onClick).not.toHaveBeenCalled();
	});

	it("says it in the ⋯ menu, under the name of the item", () => {
		show();
		fireEvent.click(screen.getByRole("button", { name: "Ще" }));

		const item = screen.getByRole("menuitem", { name: /Тег/ });
		expect(item.getAttribute("aria-disabled")).toBe("true");
		expect(item.textContent).toContain(REASON);
	});
});
