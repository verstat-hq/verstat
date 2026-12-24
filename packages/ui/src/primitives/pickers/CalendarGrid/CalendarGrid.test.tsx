// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { addDaysToPlainDate, todayInZone } from "@verstat/values";
import type React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { uiLocales } from "../../../locales/index.js";
import { DateFormatterProvider } from "../../../utils/use-date-formatter.js";
import { plainDateToJsDate } from "../internal/range-draft.js";
import { CalendarGrid } from "./CalendarGrid.js";

/**
 * The "Today" button.
 *
 * The test was written after a defect: the button selected today past the grid and asked neither
 * the bounds nor the disabled days. In a field with edges, the day was selected past them, and
 * where a choice is saved at once, it was saved.
 *
 * The edges are set from the real today, not by faking the clock: what is checked is the relation
 * of the day to the bound, and it is the same on any day of a run. Today is the one of the zone of
 * the provider, as the grid's is: which day that is, near midnight too, `calendar-today.test.tsx`
 * checks.
 */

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

const TIME_ZONE = "Europe/Kyiv";

/** The provider of the grid: its time zone, and the language of i18n, Ukrainian. */
function Providers({ children }: { children: React.ReactNode }): React.ReactElement {
	return <DateFormatterProvider timeZone={TIME_ZONE}>{children}</DateFormatterProvider>;
}

/** A caption of a consumer's own, which the grid must not take. */
function ForeignCaption(): React.ReactElement {
	return <span>a foreign caption</span>;
}

/** The cell of the day `shift` days away from today in the zone of the provider. */
function midnight(shift = 0): Date {
	return plainDateToJsDate(addDaysToPlainDate(todayInZone(TIME_ZONE), shift));
}

function todayButton(): HTMLButtonElement {
	return screen.getByRole("button", { name: "Сьогодні" }) as HTMLButtonElement;
}

/** A month in the past, so that no day of it is today, whatever the day of a run. */
const JULY_2025 = new Date(2025, 6, 1);

/** The labels of the weekdays of the header, for screen readers, in their order. */
function weekdayLabels(container: HTMLElement): (string | null)[] {
	return Array.from(container.querySelectorAll("thead th"), (cell) =>
		cell.getAttribute("aria-label"),
	);
}

describe("CalendarGrid — its own parts of the grid and the language", () => {
	// A defect: the consumer's props were spread after the built-in ones, and the `components` or
	// `classNames` passed replaced the caption with its arrows and the styles entirely.
	it("the components and classNames passed don't replace the caption and the styles of the grid", () => {
		const { container } = render(
			<CalendarGrid
				mode="single"
				selected={undefined}
				onSelect={vi.fn()}
				components={{ MonthCaption: ForeignCaption }}
				classNames={{ month: "foreign-month" }}
			/>,
			{ wrapper: Providers },
		);

		expect(screen.queryByText("a foreign caption")).toBeNull();
		expect(container.querySelector(".foreign-month")).toBeNull();
		// The caption of the grid is in place, with the arrows that turn the months.
		expect(container.querySelectorAll("button[aria-label]").length).toBeGreaterThan(0);
	});

	// A defect of the type: `locale` was the intersection of a string with the locale of
	// `react-day-picker` and accepted nothing; the compilation of this test is the check itself.
	it("locale takes a language code and translates the weekdays", () => {
		const { container, rerender } = render(
			<CalendarGrid mode="single" selected={undefined} onSelect={vi.fn()} locale="en" />,
			{ wrapper: Providers },
		);
		const english = container.querySelector("thead")?.textContent ?? "";

		rerender(<CalendarGrid mode="single" selected={undefined} onSelect={vi.fn()} locale="uk" />);
		const ukrainian = container.querySelector("thead")?.textContent ?? "";

		expect(english).not.toBe("");
		expect(english).not.toBe(ukrainian);
	});
});

/**
 * The words of the grid are written by `Intl` in the language of the grid: the caption, the
 * weekdays, the months of the overlay and the labels for screen readers, the full date of a day
 * among them. Written by the locale of date-fns, the label of a day would stay English, as would
 * every language but the three the grid had a locale for.
 */
describe("CalendarGrid — the words of the grid in its language", () => {
	it("an English grid writes the months, the weekdays and the date of a day in English", () => {
		const { container } = render(
			<CalendarGrid
				mode="single"
				selected={undefined}
				onSelect={vi.fn()}
				locale="en"
				defaultMonth={JULY_2025}
			/>,
			{ wrapper: Providers },
		);

		expect(container.querySelector("[lang]")?.getAttribute("lang")).toBe("en");
		expect(weekdayLabels(container)[0]).toBe("Monday");
		expect(screen.getByRole("button", { name: "Tuesday, July 15, 2025" })).toBeDefined();

		fireEvent.click(screen.getByText("July 2025"));

		expect(screen.getByRole("button", { name: "Jan" })).toBeDefined();
	});

	it("a Ukrainian interface gives a Ukrainian grid: the language of i18n reaches it through the provider", () => {
		const { container } = render(
			<CalendarGrid
				mode="single"
				selected={undefined}
				onSelect={vi.fn()}
				defaultMonth={JULY_2025}
			/>,
			{ wrapper: Providers },
		);

		expect(container.querySelector("[lang]")?.getAttribute("lang")).toBe("uk");
		expect(weekdayLabels(container)[0]).toBe("понеділок");
		expect(screen.getByRole("button", { name: "вівторок, 15 липня 2025 р." })).toBeDefined();

		fireEvent.click(screen.getByText("Липень 2025 р."));

		expect(screen.getByRole("button", { name: "Січ." })).toBeDefined();
	});

	it("a language outside the kit's dictionaries, such as kk, works", () => {
		const { container } = render(
			<CalendarGrid
				mode="single"
				selected={undefined}
				onSelect={vi.fn()}
				locale="kk"
				defaultMonth={JULY_2025}
			/>,
			{ wrapper: Providers },
		);

		expect(weekdayLabels(container)[0]).toBe("дүйсенбі");
		expect(screen.getByText("2025 ж. шілде")).toBeDefined();
		expect(screen.getByRole("button", { name: "2025 ж. 15 шілде, сейсенбі" })).toBeDefined();
	});

	it("the week starts on Monday in English too", () => {
		// The first day of the week is a property of the country, not of the language: taken from
		// English, it would be Sunday, and switching the language would shift the layout by a day.
		const { container } = render(
			<CalendarGrid
				mode="single"
				selected={undefined}
				onSelect={vi.fn()}
				locale="en"
				defaultMonth={JULY_2025}
			/>,
			{ wrapper: Providers },
		);

		expect(weekdayLabels(container)).toEqual([
			"Monday",
			"Tuesday",
			"Wednesday",
			"Thursday",
			"Friday",
			"Saturday",
			"Sunday",
		]);
		// The first cell of the month is the Monday before July 1, 2025, a Tuesday.
		expect(container.querySelector("tbody button")?.getAttribute("aria-label")).toBe(
			"Monday, June 30, 2025",
		);
	});
});

/**
 * The words of the label of a day, which wrap its full date: "today" and "selected".
 *
 * The test was written after a defect: they were the words of the library, in English in every
 * language, so a Ukrainian screen reader read "Today, середа, 16 липня 2025 р., selected". Today is
 * set by the property of the library, so the day is the same on any day of a run.
 */
describe("CalendarGrid — the words of the label of a day in the language of the interface", () => {
	/** Wednesday, July 16, 2025: "today" for the grid. */
	const JULY_16_2025 = new Date(2025, 6, 16);

	it("today and the selected day are named in Ukrainian", () => {
		render(
			<CalendarGrid
				mode="single"
				selected={new Date(2025, 6, 15)}
				onSelect={vi.fn()}
				today={JULY_16_2025}
				defaultMonth={JULY_2025}
			/>,
			{ wrapper: Providers },
		);

		expect(
			screen.getByRole("button", { name: "Сьогодні, середа, 16 липня 2025 р." }),
		).toBeDefined();
		expect(
			screen.getByRole("button", { name: "вівторок, 15 липня 2025 р., обрано" }),
		).toBeDefined();
	});

	it("today selected has both words", () => {
		render(
			<CalendarGrid
				mode="single"
				selected={JULY_16_2025}
				onSelect={vi.fn()}
				today={JULY_16_2025}
				defaultMonth={JULY_2025}
			/>,
			{ wrapper: Providers },
		);

		expect(
			screen.getByRole("button", { name: "Сьогодні, середа, 16 липня 2025 р., обрано" }),
		).toBeDefined();
	});

	it("a grid without a mode names today in its cell in Ukrainian too", () => {
		// Without a mode the days are not buttons, and the label is the cell's own.
		const { container } = render(<CalendarGrid today={JULY_16_2025} defaultMonth={JULY_2025} />, {
			wrapper: Providers,
		});

		expect(container.querySelector('td[data-day="2025-07-16"]')?.getAttribute("aria-label")).toBe(
			"Сьогодні, середа, 16 липня 2025 р.",
		);
	});
});

/**
 * The capital at the start of the caption, of a weekday and of a month of the overlay.
 *
 * Written after a defect: the class `capitalize` raised the first letter of every word, and the
 * caption read «Листопад 2026 Р.» in Ukrainian and "Noviembre De 2026" in Spanish.
 */
describe("CalendarGrid — a capital only at the start of its text", () => {
	const NOVEMBER_2026 = new Date(2026, 10, 1);

	const renderIn = (locale: string, numberOfMonths = 1) =>
		render(
			<CalendarGrid
				mode="single"
				selected={undefined}
				onSelect={vi.fn()}
				locale={locale}
				numberOfMonths={numberOfMonths}
				defaultMonth={NOVEMBER_2026}
			/>,
			{ wrapper: Providers },
		);

	it.each([
		["uk", "Листопад 2026 р.", "Грудень 2026 р."],
		["ru", "Ноябрь 2026 г.", "Декабрь 2026 г."],
		["es", "Noviembre de 2026", "Diciembre de 2026"],
		["en", "November 2026", "December 2026"],
		// The text begins with the year, and the month inside it is written small.
		["kk", "2026 ж. қараша", "2026 ж. желтоқсан"],
		// Georgian writes no capital at the start of a word.
		["ka", "ნოემბერი, 2026", "დეკემბერი, 2026"],
	])("the captions of two months in %s", (locale, first, second) => {
		renderIn(locale, 2);

		// The first is the button of the overlay, the second is only a text.
		expect(screen.getByRole("button", { name: first })).toBeDefined();
		expect(screen.getByText(second)).toBeDefined();
	});

	it("the weekdays, and the months of the overlay", () => {
		// Mongolian writes a short month in two words, "11-р сар".
		const { unmount } = renderIn("mn");
		fireEvent.click(screen.getByText("2026 оны арван нэгдүгээр сар"));
		expect(screen.getByRole("button", { name: "11-р сар" })).toBeDefined();
		unmount();

		const { container } = renderIn("uk");
		expect(container.querySelector("thead th")?.textContent).toBe("Пн");
		fireEvent.click(screen.getByRole("button", { name: "Листопад 2026 р." }));
		expect(screen.getByRole("button", { name: "Лист." })).toBeDefined();
	});

	it("no class raises the letters of the grid", () => {
		const { container } = renderIn("uk", 2);
		fireEvent.click(screen.getByRole("button", { name: "Листопад 2026 р." }));

		expect(container.innerHTML).not.toMatch(/\bcapitalize\b/);
	});
});

describe("CalendarGrid — the “Today” button", () => {
	it("without bounds, selects today as the start of the day, as a cell of the grid does", () => {
		const onSelect = vi.fn();
		render(<CalendarGrid mode="single" selected={undefined} onSelect={onSelect} />, {
			wrapper: Providers,
		});

		fireEvent.click(todayButton());

		expect(onSelect).toHaveBeenCalledTimes(1);
		// The call is there: the line above checks it.
		expect((onSelect.mock.calls[0]![0] as Date).getTime()).toBe(midnight().getTime());
	});

	it("today later than the upper bound: the button is off and selects no day", () => {
		const onSelect = vi.fn();
		const yesterday = midnight(-1);
		render(
			<CalendarGrid
				mode="single"
				selected={undefined}
				onSelect={onSelect}
				disabled={(day: Date) => day > yesterday}
				endMonth={yesterday}
			/>,
			{ wrapper: Providers },
		);

		expect(todayButton().disabled).toBe(true);
		fireEvent.click(todayButton());

		expect(onSelect).not.toHaveBeenCalled();
	});

	it("today earlier than the lower bound: the button is off", () => {
		const tomorrow = midnight(1);
		render(
			<CalendarGrid
				mode="single"
				selected={undefined}
				onSelect={vi.fn()}
				disabled={(day: Date) => day < tomorrow}
				startMonth={tomorrow}
			/>,
			{ wrapper: Providers },
		);

		expect(todayButton().disabled).toBe(true);
	});

	it("today on the upper bound itself is selected", () => {
		// The bound comes at midnight: with the current time instead of the start of the day, today
		// would be "later" than it.
		const onSelect = vi.fn();
		const today = midnight();
		render(
			<CalendarGrid
				mode="single"
				selected={undefined}
				onSelect={onSelect}
				disabled={(day: Date) => day > today}
				endMonth={today}
			/>,
			{ wrapper: Providers },
		);

		expect(todayButton().disabled).toBe(false);
		fireEvent.click(todayButton());

		expect(onSelect).toHaveBeenCalledTimes(1);
	});

	it("the month of today beyond the edge of the range: the button is off even without disabled days", () => {
		const today = midnight();
		const monthAgo = new Date(today.getFullYear(), today.getMonth() - 1, 1);
		render(
			<CalendarGrid mode="single" selected={undefined} onSelect={vi.fn()} endMonth={monthAgo} />,
			{ wrapper: Providers },
		);

		expect(todayButton().disabled).toBe(true);
	});

	it("in the range mode the button only turns the months and doesn't obey the disabled days", () => {
		const yesterday = midnight(-1);
		render(
			<CalendarGrid
				mode="range"
				selected={undefined}
				onSelect={vi.fn()}
				disabled={(day: Date) => day > yesterday}
			/>,
			{ wrapper: Providers },
		);

		expect(todayButton().disabled).toBe(false);
	});
});
