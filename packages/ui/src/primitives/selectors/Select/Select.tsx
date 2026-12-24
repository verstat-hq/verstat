import * as Popover from "@radix-ui/react-popover";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useTranslation } from "@verstat/i18n";
import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { useLayoutMode } from "../../../environment/useLayoutMode.js";
import { pressable } from "../../../press/index.js";
import type { ControlSize } from "../../../types/size.js";
import { cn } from "../../../utils/cn.js";
import { usePortalContainer } from "../../../utils/use-portal-container.js";
import { cva } from "../../../utils/variants.js";
import {
	FormField,
	type FormFieldProps,
	formatErrorMessage,
	useFormField,
} from "../../controls/FormField/index.js";
import { Count, itemCountOf } from "../../display/Count/index.js";
import { BottomSheet } from "../../feedback/BottomSheet/index.js";

/* ================================
 * Types
 * ================================ */

export type SelectValue = string | number;

/**
 * An action by the trigger, nameless on purpose: the component doesn't know what the
 * action is. The caller gives it its meaning ("create on the fly", "open the directory");
 * here are only the icon, the handler and the position.
 */
export interface SelectAction {
	/** The content of the button, usually an icon */
	icon: React.ReactNode;

	/** The click handler */
	onClick: () => void;

	/** The label for a screen reader and for the tooltip */
	label: string;

	/** On which side of the trigger (on the right by default) */
	position?: "append" | "prepend";

	/** Disable the button whatever the state of the field */
	disabled?: boolean;
}

/**
 * Everything that is NOT about the data: the look, the states and the behavior.
 * The one place where these props are described: wrappers over Select don't declare them
 * again, they take this type whole.
 */
export interface SelectBaseProps extends FormFieldProps {
	/** The value selected now: a single one, an array (multi-select), or null */
	value?: SelectValue | SelectValue[] | null;

	/** Turns the multiple choice on explicitly (a reset gives [], and null in a single choice) */
	multiple?: boolean;

	/** Called on a selection */
	// biome-ignore lint/suspicious/noExplicitAny: callback receives single value, null or array
	onChange?: (value: any) => void;

	/** The placeholder when nothing is selected */
	placeholder?: string;

	/** The look */
	variant?: "outlined" | "filled";

	/** The size of the select (sm: 32px, md: 40px, lg: 48px) */
	size?: ControlSize;

	/** Whether the value can be reset to null or [] */
	clearable?: boolean;

	/**
	 * The items are loading. The trigger is disabled, and the panel says so.
	 * The flag describes the call, not the source of the data: the component doesn't know
	 * where the data comes from.
	 */
	loading?: boolean;

	/** Overrides the text of loading */
	loadingText?: string;

	/** Overrides the text of an empty list */
	emptyText?: string;

	/** A button of an action next to the trigger */
	action?: SelectAction;

	/**
	 * A search line in the panel.
	 *
	 * `"auto"` (the default) shows it when there are more items than `SEARCH_THRESHOLD`: in
	 * a list of five items it takes a line and the first tap, and a list of forty has to be
	 * scrolled without it. A threshold rather than the consumer's decision, because the answer
	 * depends on **the data**, not on the place of the call: the same select is short where
	 * there is little data and long where there is a lot.
	 *
	 * `true` / `false` force it, when the consumer knows better.
	 *
	 * The search goes **through the loaded list**: there is no search on the server, the
	 * component searches the items it is given.
	 */
	searchable?: boolean | "auto";

	/** Overrides the placeholder of the search line */
	searchPlaceholder?: string;
}

/** The base plus the data: the only part of the API that depends on the type of an item. */
export interface SelectProps<T extends Record<string, unknown>> extends SelectBaseProps {
	/** The items to choose from */
	items: T[];

	/** The key used as the value (the identifier) */
	itemValue: keyof T & string;

	/** The key used as the displayed text */
	itemLabel: keyof T & string;

	/** The key of the second line of an item (a phone, a price, a category) */
	itemCaption?: keyof T & string;

	/** The key of the number by the label: how many records the option has. Not named, no number */
	itemCount?: keyof T & string;
}

/* ================================
 * The styles of the trigger (on a par with Input)
 * ================================ */

const triggerVariants = cva(
	"w-full text-left text-on-surface font-sans transition-colors duration-200 focus:outline-none disabled:opacity-[0.38] disabled:pointer-events-none cursor-pointer select-none flex items-center justify-between gap-2",
	{
		variants: {
			variant: {
				outlined:
					"bg-transparent border border-outline rounded-control focus:border-primary focus:ring-1 focus:ring-primary",
				filled:
					"bg-surface-container-highest border-b-2 border-on-surface-variant/40 rounded-t-control focus:border-primary focus:bg-surface-container-high",
			},
			triggerSize: {
				sm: "h-8 px-3 text-xs",
				md: "h-10 px-3.5 text-sm",
				lg: "h-12 px-4 text-base",
			},
		},
		defaultVariants: {
			variant: "outlined",
			triggerSize: "md",
		},
	},
);

const actionVariants = cva(
	"shrink-0 flex items-center justify-center rounded-control border border-outline text-primary transition-colors cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary hover:bg-primary/8 disabled:opacity-[0.38] disabled:pointer-events-none",
	{
		variants: {
			actionSize: {
				sm: "h-8 w-8",
				md: "h-10 w-10",
				lg: "h-12 w-12",
			},
		},
		defaultVariants: {
			actionSize: "md",
		},
	},
);

/** The height of a row of the list: one line or two. The virtualizer refines it by measuring. */
const ROW_HEIGHT = { single: 44, withCaption: 60 } as const;

/**
 * From which size of the list `searchable: "auto"` shows the search line.
 *
 * Six is about what the panel shows without scrolling (a panel of 240px against rows of
 * 44–60px). While the whole list is in view, finding by eye is faster than typing, and the
 * search line takes room and the first tap; once the tail starts to hide, it is the other
 * way round.
 *
 * The number was picked on real data: with a threshold of 8, a list of eight records had no
 * search, though half of it was already hidden under the scroll.
 */
const SEARCH_THRESHOLD = 6;

/* ================================
 * The component
 * ================================ */

/**
 * Select — a field that picks from a list.
 * Desktop: a Radix Popover drop-down. Mobile: a BottomSheet.
 * The list is virtualized, so its size is not limited.
 *
 * The component knows nothing of where the items come from: `items`, `loading` and
 * `action` come from outside, and it only shows them.
 *
 * @example
 * <Select
 *   items={categories}
 *   itemValue="id"
 *   itemLabel="name"
 *   value={selectedId}
 *   onChange={setSelectedId}
 *   label="Category"
 *   placeholder="Choose a category"
 * />
 */
function Select<T extends Record<string, unknown>>({
	items,
	itemValue,
	itemLabel,
	itemCaption,
	itemCount,
	value,
	multiple = false,
	onChange,
	placeholder = "",
	label,
	required,
	helperText,
	errorMessage,
	variant = "outlined",
	size = "md",
	clearable = false,
	loading = false,
	loadingText,
	emptyText,
	action,
	searchable = "auto",
	searchPlaceholder,
	disabled = false,
	fullWidth = true,
	containerClassName,
	id,
}: SelectProps<T>): React.ReactElement {
	const { t } = useTranslation("ui");
	const [isOpen, setIsOpen] = useState(false);
	const isMobile = useLayoutMode() === "mobile";
	const formFieldContext = useFormField();

	// The final ids and states, with the parent FormField taken into account
	const generatedId = useId();
	const triggerId = id ?? formFieldContext?.id ?? `select-trigger-${generatedId}`;
	const listboxId = `select-listbox-${generatedId}`;

	const errorText = formatErrorMessage(errorMessage);
	const hasError = Boolean(errorText) || (formFieldContext?.hasError ?? false);
	const effectiveDisabled = disabled || loading || (formFieldContext?.disabled ?? false);

	const helperTextContent = errorText || helperText;
	const effectiveHelperId = helperTextContent ? `${triggerId}-helper` : formFieldContext?.helperId;

	const isMulti = multiple || Array.isArray(value);

	/* --------------------------------
	 * Virtualization of the list
	 * -------------------------------- */
	// A library rather than a window of our own: the hard part of virtualization is not
	// showing the right range but measuring rows of variable height, keeping the position on
	// scroll and `scrollToIndex` for the keyboard — ready, tested mechanics that a home-made
	// window would cost more and break more quietly.
	//
	// The scroll container lives in state, not in a ref: the panel mounts in a separate
	// commit (Radix Presence or BottomSheet), and with a ref the virtualizer would never see
	// it — only a new render makes it read `getScrollElement` again. With a ref, the list
	// stays empty at the right total height, without an error or a warning: change this
	// knowingly.
	const [scrollEl, setScrollEl] = useState<HTMLDivElement | null>(null);

	// Where to portal the panel: into a modal if the select is inside one, otherwise into
	// body. The node of the trigger is in state too: the portal has to mount again once the
	// container is known.
	const [triggerWrapEl, setTriggerWrapEl] = useState<HTMLDivElement | null>(null);
	const portalContainer = usePortalContainer(triggerWrapEl);

	/* --------------------------------
	 * Search through the loaded list
	 * -------------------------------- */
	const [search, setSearch] = useState("");

	// The search line is decided by the length of the list, not by the place of the call:
	// the same select is short where there is little data and long where there is a lot.
	const showSearch = searchable === "auto" ? items.length > SEARCH_THRESHOLD : searchable;

	/**
	 * The filtered list. It matches the label and the second line: people search by a phone
	 * as often as by a name, and both lines are on the screen already.
	 *
	 * Case is folded with `toLocaleLowerCase`: in some languages, such as Turkish, it folds
	 * differently from English, and `toLowerCase` silently misses.
	 */
	const visibleItems = useMemo(() => {
		const query = search.trim().toLocaleLowerCase();
		if (!query || !showSearch) return items;

		return items.filter((item) => {
			const label = String(item[itemLabel] ?? "").toLocaleLowerCase();
			const caption = itemCaption ? String(item[itemCaption] ?? "").toLocaleLowerCase() : "";
			return label.includes(query) || caption.includes(query);
		});
	}, [items, search, showSearch, itemLabel, itemCaption]);

	const virtualizer = useVirtualizer({
		count: visibleItems.length,
		getScrollElement: () => scrollEl,
		estimateSize: () => (itemCaption ? ROW_HEIGHT.withCaption : ROW_HEIGHT.single),
		overscan: 8,
	});

	/* --------------------------------
	 * Keyboard navigation
	 * -------------------------------- */
	const [focusedIndex, setFocusedIndex] = useState(-1);

	// Only the visible rows are rendered, so the row is first brought into the window, and
	// the focus is set after it has appeared in the DOM.
	useEffect(() => {
		if (!isOpen || focusedIndex < 0) return;
		virtualizer.scrollToIndex(focusedIndex);
		const frame = requestAnimationFrame(() => {
			const option = scrollEl?.querySelector<HTMLElement>(`[data-index="${focusedIndex}"]`);
			if (option && document.activeElement !== option) option.focus();
		});
		return () => cancelAnimationFrame(frame);
	}, [isOpen, focusedIndex, virtualizer, scrollEl]);

	/* --------------------------------
	 * Computed: display text
	 * -------------------------------- */
	const displayText = useMemo(() => {
		if (value === undefined || value === null) return "";

		if (isMulti) {
			if (!Array.isArray(value)) return "";
			const selectedItems = items.filter((item) =>
				(value as SelectValue[]).includes(item[itemValue] as SelectValue),
			);
			return selectedItems.map((item) => String(item[itemLabel])).join(", ");
		}

		const selectedItem = items.find((item) => item[itemValue] === value);
		return selectedItem ? String(selectedItem[itemLabel]) : "";
	}, [value, items, itemValue, itemLabel, isMulti]);

	/* --------------------------------
	 * Whether an item is selected
	 * -------------------------------- */
	const isSelected = useCallback(
		(itemVal: SelectValue): boolean => {
			if (isMulti) {
				return Array.isArray(value) && value.includes(itemVal);
			}
			return value === itemVal;
		},
		[value, isMulti],
	);

	/* --------------------------------
	 * Selecting an item
	 * -------------------------------- */
	const handleSelect = useCallback(
		(itemVal: SelectValue) => {
			if (isMulti) {
				if (onChange) {
					const currentValues = Array.isArray(value) ? [...value] : [];
					const newValues = currentValues.includes(itemVal)
						? currentValues.filter((v) => v !== itemVal)
						: [...currentValues, itemVal];
					onChange(newValues);
				}
				// Multi-select: the panel stays open
			} else {
				if (clearable && value === itemVal) {
					onChange?.(null);
				} else {
					onChange?.(itemVal);
				}
				setIsOpen(false);
			}
		},
		[onChange, value, isMulti, clearable],
	);

	function handleKeyDown(event: React.KeyboardEvent): void {
		if (!isOpen) {
			if (
				event.key === "ArrowDown" ||
				event.key === "ArrowUp" ||
				event.key === "Enter" ||
				event.key === " "
			) {
				event.preventDefault();
				setIsOpen(true);
			}
			return;
		}

		switch (event.key) {
			case "ArrowDown": {
				event.preventDefault();
				setFocusedIndex((current) => Math.min(current + 1, visibleItems.length - 1));
				break;
			}
			case "ArrowUp": {
				event.preventDefault();
				setFocusedIndex((current) => Math.max(current - 1, 0));
				break;
			}
			case "Enter":
			case " ": {
				event.preventDefault();
				const item = visibleItems[focusedIndex];
				if (item) handleSelect(item[itemValue] as SelectValue);
				break;
			}
			case "Escape": {
				event.preventDefault();
				setIsOpen(false);
				break;
			}
		}
	}

	function handleOpenChange(open: boolean): void {
		setIsOpen(open);
		if (open) setFocusedIndex(-1);
		// A query lives for exactly one opening of the panel: coming back to the list and
		// seeing yesterday's filter is an "empty list" out of nowhere.
		setSearch("");
	}

	/* --------------------------------
	 * Shared option list
	 * -------------------------------- */
	function renderStatusRow(text: string): React.ReactElement {
		return <div className="px-4 py-3 text-sm text-on-surface-variant italic">{text}</div>;
	}

	function renderOptionList(): React.ReactElement {
		if (loading) return renderStatusRow(loadingText ?? t("select.loading"));
		if (items.length === 0) return renderStatusRow(emptyText ?? t("select.empty"));
		// "Nothing found" is not the same as "no items": with the second, a person waits for
		// the data to appear; with the first, they write the query another way.
		if (visibleItems.length === 0) return renderStatusRow(t("select.noMatches"));

		return (
			<div
				id={listboxId}
				role="listbox"
				aria-multiselectable={isMulti || undefined}
				onKeyDown={handleKeyDown}
				style={{ height: virtualizer.getTotalSize(), position: "relative" }}
			>
				{virtualizer.getVirtualItems().map((virtualRow) => {
					// The virtualizer counts the rows of `visibleItems`, so its index is in the list.
					const item = visibleItems[virtualRow.index]!;
					const val = item[itemValue] as SelectValue;
					const text = String(item[itemLabel]);
					const caption = itemCaption ? item[itemCaption] : undefined;
					const count = itemCountOf(item, itemCount);
					const selected = isSelected(val);

					return (
						<button
							key={String(val)}
							ref={virtualizer.measureElement}
							data-index={virtualRow.index}
							type="button"
							{...pressable("item")}
							role="option"
							aria-selected={selected}
							tabIndex={-1}
							className={cn(
								"absolute top-0 left-0 w-full text-left px-4 py-3 text-sm transition-colors cursor-pointer",
								"flex items-center justify-between gap-2",
								"focus:outline-none focus:bg-surface-container-high",
								selected
									? "bg-primary-container text-on-primary-container"
									: "text-on-surface hover:bg-surface-container-high",
							)}
							style={{ transform: `translateY(${virtualRow.start}px)` }}
							onClick={() => handleSelect(val)}
							onFocus={() => setFocusedIndex(virtualRow.index)}
						>
							{/* With a number, the label takes the whole line: the number and the check
							    mark stand at the right edge. */}
							<span className={cn("min-w-0", count !== undefined && "flex-1")}>
								<span className="block truncate">{text}</span>
								{caption !== undefined && caption !== null && caption !== "" && (
									<span
										className={cn(
											"block truncate text-xs",
											selected ? "text-on-primary-container/70" : "text-on-surface-variant",
										)}
									>
										{String(caption)}
									</span>
								)}
							</span>
							{count !== undefined && (
								<Count
									value={count}
									className={selected ? "text-on-primary-container/70" : undefined}
								/>
							)}
							{selected ? (
								<svg
									width="16"
									height="16"
									viewBox="0 0 16 16"
									fill="none"
									aria-hidden="true"
									className="shrink-0"
								>
									<path
										d="M3 8.5L6 11.5L13 4.5"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round"
									/>
								</svg>
							) : (
								// The check mark has its own column at the right edge, as in a select without
								// numbers. With numbers, its place is kept in an unselected row too: otherwise
								// the number would shift with the selection, and the column of numbers would
								// go in steps.
								count !== undefined && <span aria-hidden="true" className="w-4 shrink-0" />
							)}
						</button>
					);
				})}
			</div>
		);
	}

	/**
	 * The search line. It stands **above** the scroll area, not inside it: scrolled away with
	 * the list, it would stop answering "why is it empty here" exactly when the question
	 * comes up.
	 *
	 * No `autoFocus`, on purpose: on a phone it raises the keyboard over the sheet, and the
	 * list the sheet was opened for ends up behind it.
	 */
	function renderSearchRow(): React.ReactElement | null {
		if (!showSearch || loading) return null;

		return (
			<div className="px-2 pt-2 pb-1 border-b border-outline-variant/60">
				<input
					type="text"
					value={search}
					onChange={(event) => {
						setSearch(event.target.value);
						// The focus is on the line, and the list under it is filtered anew: the old
						// index would point to another item.
						setFocusedIndex(-1);
					}}
					onKeyDown={(event) => {
						// The arrows and Enter go to the list: typing is here, choosing is there.
						if (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Enter") {
							handleKeyDown(event);
						}
					}}
					placeholder={searchPlaceholder ?? t("select.searchPlaceholder")}
					aria-label={searchPlaceholder ?? t("select.searchPlaceholder")}
					className={cn(
						"w-full h-9 px-3 rounded-control bg-surface-container text-sm text-on-surface",
						"placeholder:text-on-surface-variant/60",
						"focus:outline-none focus:ring-1 focus:ring-primary",
					)}
				/>
			</div>
		);
	}

	function renderScrollArea(maxHeightClassName: string): React.ReactElement {
		return (
			<>
				{renderSearchRow()}
				<div
					ref={setScrollEl}
					className={cn("overflow-y-auto overscroll-contain py-1", maxHeightClassName)}
				>
					{renderOptionList()}
				</div>
			</>
		);
	}

	/**
	 * Radix moves the focus to the panel itself when it opens, so the first arrow comes here.
	 * After that the focus lives on an option, and its event bubbles up to the `listbox`,
	 * where it is handled, so that a step is not taken twice.
	 */
	function handleContentKeyDown(event: React.KeyboardEvent): void {
		if (event.target === event.currentTarget) handleKeyDown(event);
	}

	/* --------------------------------
	 * Trigger button
	 * -------------------------------- */
	const triggerText = displayText || (loading ? (loadingText ?? t("select.loading")) : placeholder);

	/**
	 * Clearing is a separate button **next to** the trigger, not inside it: a `<button>`
	 * can't be nested in a `<button>`, and a `<span role="button">` can't be reached from
	 * the keyboard.
	 *
	 * A second click on the selected item clears too (see `handleSelect`), but that is a
	 * gesture the user has no way to learn about. The button answers not "can it be
	 * cleared" but "can you see that it can".
	 */
	const hasValue = isMulti
		? Array.isArray(value) && value.length > 0
		: value !== null && value !== undefined;
	const showClearButton = clearable && hasValue && !effectiveDisabled;

	const triggerContent = (
		<>
			<span className={cn("truncate", !displayText && "text-on-surface-variant/60")}>
				{triggerText}
			</span>
			{/* Room for the clear button: it is positioned absolutely, and without a spacer
			    the text of the selected value would run under it. */}
			{showClearButton && <span className="w-6 shrink-0" aria-hidden="true" />}
			<svg
				width="16"
				height="16"
				viewBox="0 0 16 16"
				fill="none"
				aria-hidden="true"
				className={cn(
					"shrink-0 text-on-surface-variant transition-transform duration-200",
					isOpen && "rotate-180",
				)}
			>
				<path
					d="M4 6L8 10L12 6"
					stroke="currentColor"
					strokeWidth="1.5"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</svg>
		</>
	);

	const triggerClassName = cn(
		triggerVariants({ variant, triggerSize: size }),
		hasError && variant === "outlined" && "border-error focus:border-error focus:ring-error/20",
		hasError && variant === "filled" && "border-error focus:border-error",
	);

	const triggerProps = {
		id: triggerId,
		type: "button" as const,
		role: "combobox",
		"aria-expanded": isOpen,
		"aria-haspopup": "listbox" as const,
		"aria-controls": isOpen ? listboxId : undefined,
		"aria-invalid": hasError || undefined,
		"aria-required": required || formFieldContext?.required || undefined,
		"aria-busy": loading || undefined,
		"aria-describedby": effectiveHelperId,
		disabled: effectiveDisabled,
		className: triggerClassName,
	};

	const clearButton = showClearButton && (
		<button
			type="button"
			{...pressable("button")}
			// A multiple choice is cleared to an empty array: `null` would make every caller
			// write a separate branch for "nothing selected".
			onClick={() => onChange?.((isMulti ? [] : null) as never)}
			className={cn(
				"absolute top-1/2 -translate-y-1/2 right-9 z-10",
				"flex h-5 w-5 items-center justify-center rounded-pill",
				"bg-surface-container-highest text-on-surface-variant",
				"hover:bg-outline-variant hover:text-on-surface transition-colors cursor-pointer",
			)}
			title={t("select.clear")}
			aria-label={t("select.clear")}
		>
			<svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true">
				<path
					d="M5 5L15 15M15 5L5 15"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
				/>
			</svg>
		</button>
	);

	/* --------------------------------
	 * Control Node
	 * -------------------------------- */
	const selectControlNode = isMobile ? (
		/* ---- Mobile: BottomSheet ---- */
		<>
			<div className={cn("relative", fullWidth ? "w-full" : "w-fit")}>
				<button {...triggerProps} onClick={() => handleOpenChange(true)} onKeyDown={handleKeyDown}>
					{triggerContent}
				</button>
				{clearButton}
			</div>

			<BottomSheet
				open={isOpen}
				onClose={() => handleOpenChange(false)}
				title={label || placeholder}
			>
				{renderScrollArea("max-h-[60vh]")}
			</BottomSheet>
		</>
	) : (
		/* ---- Desktop: Radix Popover ---- */
		<Popover.Root open={isOpen} onOpenChange={handleOpenChange}>
			<div ref={setTriggerWrapEl} className={cn("relative", fullWidth ? "w-full" : "w-fit")}>
				<Popover.Trigger asChild>
					<button {...triggerProps} onKeyDown={handleKeyDown}>
						{triggerContent}
					</button>
				</Popover.Trigger>
				{clearButton}
			</div>

			<Popover.Portal container={portalContainer}>
				<Popover.Content
					side="bottom"
					align="start"
					sideOffset={4}
					onKeyDown={handleContentKeyDown}
					className={cn(
						"z-50",
						"bg-surface-container-low rounded-container shadow-elevation-2",
						"border border-outline-variant",
						"animate-in fade-in-0 zoom-in-95",
						"data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
					)}
					style={{
						width: "var(--radix-popover-trigger-width)",
					}}
				>
					{renderScrollArea("max-h-60")}
				</Popover.Content>
			</Popover.Portal>
		</Popover.Root>
	);

	/* --------------------------------
	 * The action by the trigger
	 * -------------------------------- */
	const controlNode = action ? (
		<div className="flex items-center gap-2 w-full">
			{action.position === "prepend" && renderActionButton(action, size)}
			<div className="flex-1 min-w-0">{selectControlNode}</div>
			{action.position !== "prepend" && renderActionButton(action, size)}
		</div>
	) : (
		selectControlNode
	);

	// When the props of the wrapper are passed to Select itself, and it is not inside a parent
	// FormField:
	const hasOwnFormFieldProps =
		!formFieldContext &&
		(label || helperText || errorMessage !== undefined || required || containerClassName);

	if (hasOwnFormFieldProps) {
		return (
			<FormField
				id={triggerId}
				label={label}
				required={required}
				helperText={helperText}
				errorMessage={errorMessage}
				disabled={disabled}
				fullWidth={fullWidth}
				containerClassName={containerClassName}
			>
				{controlNode}
			</FormField>
		);
	}

	return controlNode;
}

function renderActionButton(action: SelectAction, size: ControlSize): React.ReactElement {
	return (
		<button
			type="button"
			{...pressable("button")}
			onClick={action.onClick}
			disabled={action.disabled}
			aria-label={action.label}
			title={action.label}
			className={actionVariants({ actionSize: size })}
		>
			{action.icon}
		</button>
	);
}

Select.displayName = "Select";

export { Select, triggerVariants };
