import { useTranslation } from "@verstat/i18n";
import { todayInZone, WEEK_STARTS_ON } from "@verstat/values";
import { addMonths, setMonth, setYear, startOfDay, subMonths } from "date-fns";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import type React from "react";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
	type CustomComponents,
	DayButton,
	type DayButtonProps,
	DayPicker,
	type DayPickerProps,
	dateMatchModifiers,
	type MonthCaptionProps,
	TZDate,
} from "react-day-picker";
import { pressable } from "../../../press/index.js";
import { capitalizeFirst } from "../../../utils/capitalize-first.js";
import { cn } from "../../../utils/cn.js";
import { useDateFormatter } from "../../../utils/use-date-formatter.js";
import { IconButton } from "../../actions/IconButton/index.js";
import { plainDateToJsDate } from "../internal/range-draft.js";
import {
	yearsPage as buildYearsPage,
	canStepSelector,
	clampMonth as clampToBounds,
	isDaySelectable,
	isMonthDisabled as isMonthOutOfBounds,
	isYearDisabled as isYearOutOfBounds,
	monthBounds,
	yearsPageStart as pageStartOf,
} from "./calendar-bounds.js";
import { calendarText } from "./calendar-text.js";

/**
 * `Omit` over each branch of the union separately: `DayPickerProps` is a union of the modes of
 * selection, and a plain `Omit` would merge them into one type with no link between `mode` and
 * `selected` and `onSelect`.
 */
type OmitFromEach<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/**
 * The grid has a `locale` of its own: a language code, not a locale object of `react-day-picker`.
 * The prop of the library is taken out of the type: intersected with a string, it accepted nothing.
 */
export type CalendarGridProps = OmitFromEach<DayPickerProps, "locale"> & {
	/** The language of the grid, a code such as "uk" or "en". By default, the one of DateFormatterProvider */
	locale?: string;
	/** Show the "Today" button at the bottom, which goes to the current month and selects today */
	showTodayButton?: boolean;
	/** More CSS classes of the container */
	className?: string;
};

/**
 * CalendarGrid — the primitive of a calendar grid: a wrapper over `react-day-picker` v9, styled
 * with the MD3 design tokens. It has its own caption of a month (MonthCaption), the "Today" button,
 * a quick choice of the month and the year, and swipes on touch screens.
 *
 * The names of the months and the weekdays, the caption and the labels for screen readers are
 * written by `Intl` in the language of the grid, any language code, and "today" and "selected"
 * around the date of a day come from the kit's dictionary; the week starts on Monday in every
 * language.
 */
export function CalendarGrid({
	locale: customLocale,
	showTodayButton = true,
	className,
	numberOfMonths = 1,
	showOutsideDays = true,
	month: propMonth,
	onMonthChange: propOnMonthChange,
	...props
}: CalendarGridProps): React.ReactElement {
	const { t } = useTranslation("ui");
	const formatter = useDateFormatter();
	const activeLocale = customLocale ?? formatter.locale;
	// "Today" and "selected" in the label of a day are the kit's words, from its dictionary, as the
	// other words of the kit on the grid: the library's own are English in every language.
	const text = useMemo(
		() =>
			calendarText(activeLocale, {
				today: (date) => t("calendar.todayDate", { date }),
				selected: (date) => t("calendar.selectedDate", { date }),
			}),
		[activeLocale, t],
	);

	// The words of the grid by `Intl`; the consumer's formatters and labels go over them, as they
	// went over the library's own. What is seen on the grid begins with a capital: the weekdays here,
	// the caption and the months of the overlay below. Not by the class `capitalize`, which raises
	// every word: «Листопад 2026 Р.».
	const formatters = useMemo(() => {
		const merged = { ...text.formatters, ...props.formatters };
		const formatWeekdayName: typeof merged.formatWeekdayName = (...args) =>
			capitalizeFirst(merged.formatWeekdayName(...args), activeLocale);
		return { ...merged, formatWeekdayName };
	}, [text, props.formatters, activeLocale]);
	const labels = useMemo(() => ({ ...text.labels, ...props.labels }), [text, props.labels]);

	/* --------------------------------
	 * Bounds of the selection
	 * -------------------------------- */
	/**
	 * The edges of the range come as props of their own (`startMonth` / `endMonth`) rather than
	 * from the matcher `disabled`: a function "is this day disabled" can't tell where the range
	 * ends — it can only be asked about a given day.
	 *
	 * The arithmetic itself is in `calendar-bounds.ts`, covered by tests; what stays here is passing
	 * the edges and drawing the result.
	 */
	const { startMonth, endMonth, timeZone: cellZone } = props;
	const bounds = monthBounds(inCellZone(startMonth, cellZone), inCellZone(endMonth, cellZone));

	const clampMonth = (candidate: Date): Date =>
		clampInCellZone(candidate, startMonth, endMonth, cellZone);
	const isMonthDisabled = (year: number, monthIndex: number): boolean =>
		isMonthOutOfBounds(bounds, year, monthIndex);
	const isYearDisabled = (year: number): boolean => isYearOutOfBounds(bounds, year);

	/**
	 * Today, as the start of the day, as a cell of the grid gives it.
	 *
	 * The day is the one of the time zone the grid is in — of the provider, or of the picker around
	 * it — not of the clock of the device: near midnight the two are on different days. The day
	 * highlighted, the first month and the "Today" button all take it from here.
	 *
	 * With the current time it differed from the cell twice: `onSelect` got a moment, not a day,
	 * and the rule "later than the upper bound" refused today when it was the bound itself — the
	 * bound comes at midnight.
	 */
	const today = todayCell(props.today, cellZone, formatter.timeZone);

	// The active month on display is always inside the range, from the first frame: the initial
	// value comes from outside too, and can be beyond an edge too.
	const [activeMonth, setActiveMonth] = useState<Date>(() =>
		clampMonth(propMonth ?? props.defaultMonth ?? today),
	);

	// The direction of the animation ("next" | "prev" | null)
	const [slideDirection, setSlideDirection] = useState<"next" | "prev" | null>(null);

	// The overlay of choosing the month and the year
	const [isSelectorOpen, setIsSelectorOpen] = useState(false);
	const [selectorYear, setSelectorYear] = useState<number>(activeMonth.getFullYear());

	/**
	 * What the overlay shows: the months of the chosen year, or the years themselves.
	 *
	 * The grid of years appeared after a check on a real scenario: a date of birth in 1990 took
	 * **36 presses** of the "previous year" arrow, one per year. For a field filled in while a
	 * person waits, that is a failure of the mechanism, not an inconvenience.
	 */
	const [selectorView, setSelectorView] = useState<"months" | "years">("months");

	// The page of the grid of years: twelve years aligned to a multiple of twelve, so that a year of
	// birth is found by eye rather than counted from the current one.
	const yearsPageStart = pageStartOf(selectorYear);
	const yearsPage = buildYearsPage(selectorYear);

	// The step of the arrows in the overlay: a year in the view of months, a page of twelve in the
	// view of years. When a step is available is decided in the module of bounds, with the rest of
	// the arithmetic.
	const selectorStep = selectorView === "years" ? 12 : 1;
	const isPrevSelectorDisabled = !canStepSelector(bounds, selectorYear, "prev", selectorView);
	const isNextSelectorDisabled = !canStepSelector(bounds, selectorYear, "next", selectorView);

	/**
	 * Follows a change of the outer `month`.
	 *
	 * The bounds are applied right here, not through `clampMonth` of the component's body: that one
	 * is created anew on every render, and an effect that declared it a dependency would run on
	 * each. The edges themselves go into the dependencies honestly instead, so the month is clamped
	 * again when the range is narrowed from outside, not only when the month changes.
	 */
	useEffect(() => {
		if (!propMonth) return;

		const clamped = clampInCellZone(propMonth, startMonth, endMonth, cellZone);
		if (clamped.getTime() === activeMonth.getTime()) return;

		if (propMonth > activeMonth) {
			setSlideDirection("next");
		} else if (propMonth < activeMonth) {
			setSlideDirection("prev");
		}
		setActiveMonth(clamped);
		setSelectorYear(clamped.getFullYear());
	}, [propMonth, activeMonth, startMonth, endMonth, cellZone]);

	const handleMonthChange = (requestedMonth: Date) => {
		const newMonth = clampMonth(requestedMonth);

		if (newMonth > activeMonth) {
			setSlideDirection("next");
		} else if (newMonth < activeMonth) {
			setSlideDirection("prev");
		}
		setActiveMonth(newMonth);
		setSelectorYear(newMonth.getFullYear());
		propOnMonthChange?.(newMonth);
	};

	/**
	 * In the single mode "Today" selects a day, so it obeys the same bounds and disabled days as a
	 * cell. It used not to ask them: in a field with edges, today was selected past them, and where
	 * a choice is saved at once, it was saved.
	 *
	 * In the other modes the button only goes to the current month, and the disabled days don't
	 * concern it.
	 */
	const isTodayBlocked =
		props.mode === "single" &&
		!isDaySelectable(today, bounds, (day) =>
			props.disabled ? dateMatchModifiers(day, props.disabled) : false,
		);

	// Goes to today on a click on "Today"
	const handleGoToToday = () => {
		if (isTodayBlocked) return;
		handleMonthChange(today);
		if (props.mode === "single" && typeof props.onSelect === "function") {
			(props.onSelect as (date: Date | undefined) => void)(today);
		}
	};

	// Swipes on touch screens, without setting state on touchstart, so as not to break the taps on
	// the buttons of days on phones
	const touchStartXRef = useRef<number | null>(null);
	const touchStartYRef = useRef<number | null>(null);

	const handleTouchStart = (e: React.TouchEvent) => {
		const touch = e.touches[0];
		if (touch) {
			touchStartXRef.current = touch.clientX;
			touchStartYRef.current = touch.clientY;
		}
	};

	const handleTouchEnd = (e: React.TouchEvent) => {
		if (touchStartXRef.current === null || touchStartYRef.current === null) return;
		const touch = e.changedTouches[0];
		if (!touch) return;

		const diffX = touch.clientX - touchStartXRef.current;
		const diffY = touch.clientY - touchStartYRef.current;

		if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 40) {
			if (diffX < 0) {
				// A swipe to the left: the next month
				handleMonthChange(addMonths(activeMonth, 1));
			} else {
				// A swipe to the right: the previous month
				handleMonthChange(subMonths(activeMonth, 1));
			}
		}
		touchStartXRef.current = null;
		touchStartYRef.current = null;
	};

	// The twelve months of the overlay
	const monthsList = Array.from({ length: 12 }, (_, i) => {
		const dummyDate = setMonth(new Date(2026, 0, 1), i);
		return {
			index: i,
			label: capitalizeFirst(text.monthShort(dummyDate), activeLocale),
		};
	});

	// Choosing a month in the overlay
	const handleSelectMonthYear = (monthIndex: number) => {
		let updated = setYear(activeMonth, selectorYear);
		updated = setMonth(updated, monthIndex);
		handleMonthChange(updated);
		setIsSelectorOpen(false);
	};

	// What the caption of a month takes from the grid. The caption is a component of the module,
	// not of this body, so it gets them through a context.
	const caption: GridCaption = {
		activeMonth,
		numberOfMonths,
		isSelectorOpen,
		// The date of a caption is in the zone the grid counts in: the `timeZone` of DayPicker, or
		// the device's.
		monthYear: (month) => capitalizeFirst(text.monthYear(month, cellZone), activeLocale),
		isMonthDisabled,
		onMonthChange: handleMonthChange,
		onToggleSelector: (year) => {
			setSelectorYear(year);
			setIsSelectorOpen((prev) => !prev);
		},
	};

	return (
		<div
			data-vaul-no-drag
			onTouchStart={handleTouchStart}
			onTouchEnd={handleTouchEnd}
			className={cn("relative select-none touch-pan-y overflow-hidden", className)}
		>
			{/* The animated container of the month's grid */}
			<div
				key={activeMonth.getTime()}
				className={cn(
					"w-full",
					slideDirection === "next" && "animate-[calendar-slide-from-right_200ms_ease-out]",
					slideDirection === "prev" && "animate-[calendar-slide-from-left_200ms_ease-out]",
				)}
			>
				<GridCaptionContext.Provider value={caption}>
					<DayPicker
						// The consumer's props come first: the grid sets its caption, navigation and
						// styles itself, and the `components` or `classNames` passed don't replace them.
						{...(props as DayPickerProps)}
						// The language of the root element, for screen readers: without it the library
						// writes the code of its own locale, English.
						lang={props.lang ?? activeLocale}
						// Monday in every language. The constant lives in `@verstat/values`: the semantic
						// periods count weeks by it too, and "this week" in their list matches the week of
						// the grid. Taken from the language, the week of English would start on Sunday, and
						// switching the language would shift the layout by a day.
						weekStartsOn={props.weekStartsOn ?? WEEK_STARTS_ON}
						formatters={formatters}
						labels={labels}
						showOutsideDays={showOutsideDays}
						numberOfMonths={numberOfMonths}
						// Without it the library highlights today by the clock of the device.
						today={today}
						month={activeMonth}
						onMonthChange={handleMonthChange}
						components={GRID_COMPONENTS}
						classNames={{
							months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
							month: "space-y-3 w-full relative",
							nav: "hidden",
							month_grid: "w-full border-collapse space-y-1",
							weekdays: "flex w-full justify-between mb-1 border-b border-outline-variant/30 pb-1",
							weekday:
								"text-on-surface-variant/70 rounded-md w-9 h-7 font-semibold text-[0.75rem] text-center flex items-center justify-center",
							week: "flex w-full justify-between mt-1",
							day: cn(
								"h-9 w-9 text-center text-sm p-0 relative flex items-center justify-center focus-within:relative focus-within:z-20",
							),
							day_button: cn(
								"h-9 w-9 p-0 font-normal rounded-pill transition-colors cursor-pointer flex items-center justify-center text-on-surface",
								"hover:bg-on-surface/8",
								"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
							),
							selected: cn(
								"[&>button]:bg-primary [&>button]:!text-on-primary [&>button]:font-semibold",
								"[&>button]:hover:bg-primary [&>button]:hover:!text-on-primary",
							),
							today: cn(
								"[&>button]:font-bold",
								"[&:not([aria-selected=true]):not(.day-range-middle)>button]:text-primary [&:not([aria-selected=true]):not(.day-range-middle)>button]:ring-1 [&:not([aria-selected=true]):not(.day-range-middle)>button]:ring-primary",
								"[&[aria-selected=true]>button]:ring-1 [&[aria-selected=true]>button]:ring-inset [&[aria-selected=true]>button]:ring-on-primary/80",
								"[&.day-range-middle>button]:!text-on-primary-container [&.day-range-middle>button]:ring-1 [&.day-range-middle>button]:ring-inset [&.day-range-middle>button]:ring-primary",
							),
							outside: "text-on-surface-variant/40 opacity-50 aria-selected:opacity-30",
							disabled:
								"text-on-surface-variant/30 opacity-40 cursor-not-allowed pointer-events-none",
							hidden: "invisible",
							range_start: cn(
								"day-range-start",
								"[&>button]:bg-primary [&>button]:!text-on-primary [&>button]:font-semibold",
								"[&>button]:rounded-l-pill [&>button]:rounded-r-none",
								"[&:is(.day-range-end)>button]:rounded-pill",
								"first:[&>button]:rounded-l-pill last:[&>button]:rounded-r-pill",
							),
							range_end: cn(
								"day-range-end",
								"[&>button]:bg-primary [&>button]:!text-on-primary [&>button]:font-semibold",
								"[&>button]:rounded-r-pill [&>button]:rounded-l-none",
								"[&:is(.day-range-start)>button]:rounded-pill",
								"first:[&>button]:rounded-l-pill last:[&>button]:rounded-r-pill",
							),
							range_middle: cn(
								"day-range-middle",
								"[&>button]:bg-primary-container/80 [&>button]:!text-on-primary-container [&>button]:font-medium",
								"[&>button]:rounded-none",
								"first:[&>button]:rounded-l-pill last:[&>button]:rounded-r-pill",
							),
						}}
						className="p-2 select-none relative"
					/>
				</GridCaptionContext.Provider>
			</div>

			{/* The bottom bar with the "Today" button */}
			{showTodayButton && (
				<div className="mt-1 pt-1.5 border-t border-outline-variant/30 flex items-center justify-between px-2">
					<button
						type="button"
						{...pressable("button")}
						onClick={handleGoToToday}
						disabled={isTodayBlocked}
						className={cn(
							"rounded-control text-xs font-semibold text-primary hover:text-primary/80 transition-colors cursor-pointer [--press-inset:-0.25rem_-0.5rem]",
							"disabled:opacity-[0.38] disabled:pointer-events-none",
						)}
					>
						{t("calendar.today")}
					</button>
				</div>
			)}

			{/* The quick overlay of choosing the month and the year */}
			{isSelectorOpen && (
				<div className="absolute inset-0 z-30 bg-surface-container-lowest rounded-container p-3 flex flex-col justify-between border border-outline-variant/60 shadow-elevation-2 animate-in fade-in-0 zoom-in-95">
					{/* The switch of the year: the arrows step by a year, and in the view of the grid by
					    a page of twelve. The year itself is a button: it opens the grid. */}
					<div className="flex items-center justify-between border-b border-outline-variant/30 pb-2">
						<IconButton
							label={t("calendar.prevYear")}
							icon={ChevronLeft}
							size="sm"
							disabled={isPrevSelectorDisabled}
							onClick={() => setSelectorYear((prev) => prev - selectorStep)}
						/>
						<button
							type="button"
							{...pressable("button")}
							onClick={() => setSelectorView((prev) => (prev === "years" ? "months" : "years"))}
							aria-label={t("calendar.chooseYear")}
							className="h-8 px-3 rounded-pill inline-flex items-center justify-center gap-1.5 text-base font-bold text-on-surface cursor-pointer transition-colors hover:bg-on-surface/8"
						>
							<span>
								{selectorView === "years"
									? `${yearsPageStart}–${yearsPageStart + 11}`
									: selectorYear}
							</span>
							<ChevronDown
								className={cn(
									"h-3.5 w-3.5 text-on-surface-variant transition-transform duration-200",
									selectorView === "years" && "rotate-180 text-primary",
								)}
							/>
						</button>
						<IconButton
							label={t("calendar.nextYear")}
							icon={ChevronRight}
							size="sm"
							disabled={isNextSelectorDisabled}
							onClick={() => setSelectorYear((prev) => prev + selectorStep)}
						/>
					</div>

					{/* The grid of 12 years, in place of the months while a year is being chosen */}
					{selectorView === "years" ? (
						<div className="grid grid-cols-3 gap-2 py-3 flex-1">
							{yearsPage.map((year) => (
								<button
									key={year}
									type="button"
									{...pressable("cell")}
									disabled={isYearDisabled(year)}
									onClick={() => {
										setSelectorYear(year);
										// A year is chosen: back to the months of the same overlay, not to the
										// calendar — without a month, the choice of a year decides nothing yet.
										setSelectorView("months");
									}}
									className={cn(
										"h-10 rounded-control text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center",
										"disabled:opacity-[0.38] disabled:pointer-events-none",
										year === selectorYear
											? "bg-primary text-on-primary shadow-elevation-1"
											: "bg-surface-container-low hover:bg-primary-container/40 text-on-surface",
									)}
								>
									{year}
								</button>
							))}
						</div>
					) : (
						/* The grid of 12 months */
						<div className="grid grid-cols-3 gap-2 py-3 flex-1">
							{monthsList.map(({ index, label }) => {
								const isCurrentSelectedMonth =
									activeMonth.getFullYear() === selectorYear && activeMonth.getMonth() === index;
								return (
									<button
										key={index}
										type="button"
										{...pressable("cell")}
										disabled={isMonthDisabled(selectorYear, index)}
										onClick={() => handleSelectMonthYear(index)}
										className={cn(
											"h-10 rounded-control text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center",
											"disabled:opacity-[0.38] disabled:pointer-events-none",
											isCurrentSelectedMonth
												? "bg-primary text-on-primary shadow-elevation-1"
												: "bg-surface-container-low hover:bg-primary-container/40 text-on-surface",
										)}
									>
										{label}
									</button>
								);
							})}
						</div>
					)}

					{/* The button that closes the overlay */}
					<button
						type="button"
						{...pressable("cell")}
						onClick={() => {
							setIsSelectorOpen(false);
							// The next opening starts with the months: the grid of years is a step deeper,
							// not a mode the overlay stays in.
							setSelectorView("months");
						}}
						className="w-full py-1.5 text-xs font-semibold text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer border-t border-outline-variant/30"
					>
						{t("calendar.backToCalendar")}
					</button>
				</div>
			)}
		</div>
	);
}

/* --------------------------------
 * The zone of the cells
 * -------------------------------- */

/**
 * A date in the zone the cells of the grid are in: the `timeZone` of `DayPicker`, which makes every
 * cell a midnight of that zone, or the device's, where a `Date` is left as it is.
 *
 * The library converts the dates it is given itself; the arithmetic of the months here has to read
 * the same year and month, or the caption parts with the month drawn under it.
 */
function inCellZone<T extends Date | undefined>(date: T, cellZone: string | undefined): T {
	return date && cellZone ? (new TZDate(date, cellZone) as Date as T) : date;
}

/** Brings a month within the edges of the range, all three read in the zone of the cells. */
function clampInCellZone(
	candidate: Date,
	startMonth: Date | undefined,
	endMonth: Date | undefined,
	cellZone: string | undefined,
): Date {
	const clamped = clampToBounds(
		inCellZone(candidate, cellZone),
		inCellZone(startMonth, cellZone),
		inCellZone(endMonth, cellZone),
	);
	// An edge comes back as a plain `Date`.
	return inCellZone(clamped, cellZone);
}

/**
 * The cell of today: the day the consumer names, or today in the zone of the cells when they have
 * one of their own, or today in the zone the dates are shown in.
 */
function todayCell(given: Date | undefined, cellZone: string | undefined, timeZone: string): Date {
	if (given) return startOfDay(inCellZone(given, cellZone));
	if (cellZone) return startOfDay(new TZDate(Date.now(), cellZone));
	return plainDateToJsDate(todayInZone(timeZone));
}

/* --------------------------------
 * The caption of a month
 * -------------------------------- */

/** What the caption of a month takes from the grid. */
interface GridCaption {
	/** The active month: the first one on display */
	activeMonth: Date;
	/** How many months the grid shows */
	numberOfMonths: number;
	/** Whether the overlay of the month and the year is open */
	isSelectorOpen: boolean;
	/** The month and the year of a caption, in the language of the grid, with a capital at the start */
	monthYear: (month: Date) => string;
	/** Whether a whole month is beyond the range */
	isMonthDisabled: (year: number, monthIndex: number) => boolean;
	/** Goes to a month, kept inside the range */
	onMonthChange: (month: Date) => void;
	/** Opens or closes the overlay of the month and the year, on the year of the caption */
	onToggleSelector: (year: number) => void;
}

const GridCaptionContext = createContext<GridCaption | null>(null);

/** The default navigation of `react-day-picker` is off: the navigation is built into the caption. */
function HiddenNav(): React.ReactElement {
	return <span className="hidden" />;
}

/**
 * The grid's own caption of a month: the name of the month between the arrows, and the button of
 * the overlay of the month and the year.
 *
 * A component of the module, not a function in the body of the grid: React takes a component
 * defined in a body for a new type on every render, and would mount the caption anew each time.
 * What it needs from the grid comes through `GridCaptionContext`.
 */
function GridMonthCaption({ calendarMonth }: MonthCaptionProps): React.ReactElement {
	const { t } = useTranslation("ui");
	const caption = useContext(GridCaptionContext);
	if (caption === null) {
		throw new Error("The caption of a month is rendered only inside CalendarGrid");
	}
	const { activeMonth, numberOfMonths, isSelectorOpen, isMonthDisabled, onMonthChange } = caption;
	const monthLabel = caption.monthYear(calendarMonth.date);

	// The position of the caption in the grid relative to the active month.
	// With numberOfMonths > 1 a caption is drawn for each month, while the navigation moves one
	// shared activeMonth, so the arrows live only at the edges: "back" in the first caption,
	// "forward" in the last. The overlay of the month and the year opens from the first one only,
	// too (it is absolute over the whole container).
	const offset =
		(calendarMonth.date.getFullYear() - activeMonth.getFullYear()) * 12 +
		(calendarMonth.date.getMonth() - activeMonth.getMonth());
	const isFirst = offset === 0;
	const isLast = offset === numberOfMonths - 1;

	return (
		<div className="flex items-center justify-between h-10 w-full mb-1 px-1">
			{/* The button of the previous month */}
			{isFirst ? (
				<IconButton
					label={t("calendar.prevMonth")}
					icon={ChevronLeft}
					size="sm"
					// The arrow goes out at the edge of the range: beyond it are only months in which
					// every day is unavailable.
					disabled={isMonthDisabled(
						subMonths(activeMonth, 1).getFullYear(),
						subMonths(activeMonth, 1).getMonth(),
					)}
					onClick={() => onMonthChange(subMonths(activeMonth, 1))}
				/>
			) : (
				<span className="h-8 w-8" aria-hidden="true" />
			)}

			{/* The button that opens the overlay of the month and the year */}
			{isFirst ? (
				<button
					type="button"
					{...pressable("button")}
					onClick={() => caption.onToggleSelector(calendarMonth.date.getFullYear())}
					className="h-8 px-3 rounded-pill inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-on-surface cursor-pointer transition-colors hover:bg-on-surface/8"
				>
					<span>{monthLabel}</span>
					<ChevronDown
						className={cn(
							"h-3.5 w-3.5 text-on-surface-variant transition-transform duration-200",
							isSelectorOpen && "rotate-180 text-primary",
						)}
					/>
				</button>
			) : (
				<span className="h-8 px-3 inline-flex items-center text-sm font-semibold text-on-surface">
					{monthLabel}
				</span>
			)}

			{/* The button of the next month */}
			{isLast ? (
				<IconButton
					label={t("calendar.nextMonth")}
					icon={ChevronRight}
					size="sm"
					disabled={isMonthDisabled(
						addMonths(activeMonth, numberOfMonths).getFullYear(),
						addMonths(activeMonth, numberOfMonths).getMonth(),
					)}
					onClick={() => onMonthChange(addMonths(activeMonth, 1))}
				/>
			) : (
				<span className="h-8 w-8" aria-hidden="true" />
			)}
		</div>
	);
}

/** A day of `DayPicker` that answers a press as the rest of the kit does. */
function PressableDay(props: DayButtonProps): React.ReactElement {
	return <DayButton {...pressable("cell")} {...props} />;
}

/**
 * The parts of `DayPicker` the grid replaces. One object for every render: the consumer's
 * `components` don't replace them.
 */
const GRID_COMPONENTS: Partial<CustomComponents> = {
	Nav: HiddenNav,
	MonthCaption: GridMonthCaption,
	DayButton: PressableDay,
};
