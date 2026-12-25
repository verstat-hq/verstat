import { useTranslation } from "@verstat/i18n";
import { forwardRef, useEffect, useId, useRef, useState } from "react";
import { pressable } from "../../../press/index.js";
import type { ControlSize } from "../../../types/size.js";
import { cn } from "../../../utils/cn.js";
import { cva } from "../../../utils/variants.js";
import { COUNT_TEXT } from "../../display/Count/index.js";
import { SEGMENT_TRACK, segmentVariants } from "../../selectors/segment-variants.js";
import { tabButtonId, tabPanelId } from "./ids.js";

export type TabValue = string | number;

export interface TabItem<T = Record<string, unknown>> {
	id: TabValue;
	label: React.ReactNode;
	badge?: React.ReactNode;
	icon?: React.ComponentType<{ className?: string }>;
	disabled?: boolean;
	data?: T;
}

export interface TabsProps<T = Record<string, unknown>> {
	/** The tabs */
	items: TabItem<T>[];
	/** The active value (controlled mode) */
	value?: TabValue;
	/** The initial active value (uncontrolled mode) */
	defaultValue?: TabValue;
	/** Called when the selected tab changes */
	onChange?: (value: TabValue, item: TabItem<T>) => void;
	/**
	 * The base of the ids that tie a button to its panel (`aria-controls`).
	 *
	 * `TabView` passes it, since it has the panels. A bare strip has nothing to point to: an
	 * `aria-controls` that points nowhere is worse than none — a screen reader announces a
	 * link that isn't there.
	 */
	baseId?: string;
	/** The look: 'underline' (the default) or 'segmented' */
	variant?: "underline" | "segmented";
	/** The size of the tabs (sm, md, lg) */
	size?: ControlSize;
	/** Stretch the items to the full width of the container */
	fullWidth?: boolean;
	/** Extra CSS classes */
	className?: string;
	/** The HTML id attribute */
	id?: string;
}

/** A tab with a line under the active one. A segmented tab is a segment, as in `SegmentedControl`. */
const underlineVariants = cva(
	"inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-t-compact font-medium transition-colors min-h-touch mouse:min-h-0 disabled:opacity-disabled",
	{
		variants: {
			size: {
				sm: "gap-1.5 px-1 py-2 text-caption",
				md: "gap-2 px-1.5 py-2.5 text-body",
				lg: "gap-2.5 px-2 py-3 text-base",
			},
			isActive: {
				true: "font-semibold text-primary after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-pill after:bg-primary",
				false: "text-on-surface-variant enabled:hover:text-on-surface",
			},
			fullWidth: { true: "flex-1", false: "" },
		},
		defaultVariants: { size: "md", isActive: false, fullWidth: false },
	},
);

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
	{
		items,
		value: controlledValue,
		defaultValue,
		onChange,
		baseId,
		variant = "underline",
		size = "md",
		fullWidth = false,
		className,
		id,
	},
	ref,
) {
	const { t } = useTranslation("ui");
	const generatedId = useId();
	const containerId = id || generatedId;

	const [uncontrolledValue, setUncontrolledValue] = useState<TabValue>(
		defaultValue ?? items[0]?.id ?? "",
	);

	const activeValue = controlledValue !== undefined ? controlledValue : uncontrolledValue;

	const containerRef = useRef<HTMLDivElement>(null);
	const activeTabRef = useRef<HTMLButtonElement>(null);

	// The buttons are kept to move the focus to the next one on the arrow keys: a selection
	// without the focus would leave the keyboard on the old button.
	const buttonRefs = useRef(new Map<TabValue, HTMLButtonElement>());

	const isUnderline = variant === "underline";

	// biome-ignore lint/correctness/useExhaustiveDependencies: scroll position updates when active tab changes
	useEffect(() => {
		const timer = setTimeout(() => {
			if (activeTabRef.current && containerRef.current) {
				const container = containerRef.current;
				const activeEl = activeTabRef.current;

				const targetLeft =
					activeEl.offsetLeft - container.offsetWidth / 2 + activeEl.offsetWidth / 2;

				container.scrollTo({
					left: Math.max(0, targetLeft),
					behavior: "smooth",
				});
			}
		}, 0);

		return () => clearTimeout(timer);
	}, [activeValue]);

	const handleTabClick = (item: TabItem) => {
		if (item.disabled) return;
		if (controlledValue === undefined) {
			setUncontrolledValue(item.id);
		}
		onChange?.(item.id, item);
	};

	/**
	 * The keyboard follows the WAI-ARIA Tabs Pattern: the arrows switch, wrapping around the
	 * edge, and Home and End go to the first and the last.
	 *
	 * The selection follows the focus (automatic activation): the panels are all mounted at
	 * once, switching loads nothing, and asking for Enter after an arrow would ask for an
	 * extra press for no reason.
	 */
	const moveFocus = (from: number, step: number) => {
		const enabled = items.filter((item) => !item.disabled);
		if (enabled.length === 0) return;

		// Search from the current position, stepping around the circle and skipping the
		// disabled ones.
		let index = from;
		for (let hops = 0; hops < items.length; hops++) {
			index = (index + step + items.length) % items.length;
			const candidate = items[index];
			if (candidate && !candidate.disabled) {
				handleTabClick(candidate);
				buttonRefs.current.get(candidate.id)?.focus();
				return;
			}
		}
	};

	const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
		const currentIndex = items.findIndex((item) => item.id === activeValue);

		switch (event.key) {
			case "ArrowRight":
				event.preventDefault();
				moveFocus(currentIndex, 1);
				break;
			case "ArrowLeft":
				event.preventDefault();
				moveFocus(currentIndex, -1);
				break;
			case "Home":
				event.preventDefault();
				moveFocus(-1, 1);
				break;
			case "End":
				event.preventDefault();
				moveFocus(items.length, -1);
				break;
			default:
				break;
		}
	};

	return (
		<div
			ref={ref}
			id={containerId}
			className={cn("w-full select-none", isUnderline && "border-b", className)}
		>
			<div
				ref={containerRef}
				role="tablist"
				aria-label={t("nav.tabs")}
				onKeyDown={handleKeyDown}
				className={cn(
					"flex items-center overflow-x-auto no-scrollbar scroll-smooth",
					isUnderline ? "gap-6" : cn("gap-0.5", SEGMENT_TRACK),
				)}
			>
				{items.map((tab) => {
					const isActive = tab.id === activeValue;
					const Icon = tab.icon;

					return (
						<button
							key={String(tab.id)}
							ref={(node) => {
								if (isActive) activeTabRef.current = node;
								if (node) buttonRefs.current.set(tab.id, node);
								else buttonRefs.current.delete(tab.id);
							}}
							type="button"
							{...pressable("item")}
							role="tab"
							id={baseId ? tabButtonId(baseId, tab.id) : undefined}
							aria-controls={baseId ? tabPanelId(baseId, tab.id) : undefined}
							aria-selected={isActive}
							aria-disabled={tab.disabled}
							disabled={tab.disabled}
							// One tab stop for the whole strip: inside it, the arrows move; otherwise
							// the keyboard would stop at every tab on its way to the content.
							tabIndex={isActive ? 0 : -1}
							onClick={() => handleTabClick(tab)}
							className={(isUnderline ? underlineVariants : segmentVariants)({
								size,
								isActive,
								fullWidth,
							})}
						>
							{Icon && <Icon className="size-4 shrink-0" />}
							<span>{tab.label}</span>
							{/* `Boolean`, not the counter itself: React renders `0 && …` as a bare zero. */}
							{Boolean(tab.badge) && (
								<span className={cn(COUNT_TEXT, isActive && !isUnderline && "text-on-surface")}>
									{tab.badge}
								</span>
							)}
						</button>
					);
				})}
			</div>
		</div>
	);
});

Tabs.displayName = "Tabs";
