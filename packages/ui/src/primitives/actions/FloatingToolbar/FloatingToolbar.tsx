import { useTranslation } from "@verstat/i18n";
import { Search } from "lucide-react";
import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "../../../utils/cn.js";
import { isInScrollContainer } from "../../../utils/scroll-container.js";
import { useBothRefs } from "../../../utils/use-both-refs.js";
import { IconCount } from "../../display/Count/index.js";
import { useToastLandmark } from "../../feedback/Toast/toast-place.js";
import { Button } from "../Button/index.js";
import { IconButton } from "../IconButton/index.js";
import { ToolbarOverflowMenu } from "./ToolbarOverflowMenu.js";
import { ToolbarSearchField } from "./ToolbarSearchField.js";
import type { ToolbarAction, ToolbarIconAction, ToolbarPrimaryAction } from "./types.js";
import { useRovingFocus } from "./use-roving-focus.js";

export interface FloatingToolbarProps
	extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onSearch"> {
	/** On the left: "back" or a cross. What happens is the caller's decision. */
	leadingAction?: ToolbarIconAction;
	/** Text of the state: "3 selected", "5 of 18". Announced as a status. */
	status?: string;
	/** Given — the panel has a magnifier. Gets every change of the string, clearing included. */
	onSearch?: (value: string) => void;
	/** Text of the search. The toolbar doesn't keep it; a non-empty one puts a dot on the magnifier. */
	searchValue?: string;
	/** Placeholder of the search field — what is searched here. Without it, the common one of the `ui` dictionary. */
	searchPlaceholder?: string;
	/** Visible actions — an icon each. */
	actions?: ToolbarIconAction[];
	/** Actions in the ⋯ menu. Empty — no ⋯ button. */
	hiddenActions?: ToolbarAction[];
	/** The primary action: one, on the right. With its label, unless the caller chose `iconOnly`. */
	primaryAction?: ToolbarPrimaryAction;
	/** Label of the panel for screen readers. By default `toolbar.label` of the `ui` dictionary ("Actions"). */
	label?: string;
}

const BADGE_MAX = 99;

/**
 * A button of the panel by the state of its action. One that says why it is disabled is disabled by
 * `aria-disabled` alone: a native `disabled` would take it out of the moves of the arrows, and the
 * reason with it.
 */
function stateOf({ disabled, onClick }: ToolbarAction) {
	return typeof disabled === "string" && disabled
		? { "aria-disabled": true, tooltip: disabled }
		: { disabled: Boolean(disabled), onClick };
}

/**
 * A floating panel of actions. The component that needs it plugs it in — a card, a list,
 * a sheet, a form — and it stands **at the bottom of that component**.
 *
 * **The toolbar decides nothing.** It draws what it is given and calls the callbacks; what
 * a press does is known to the caller. Multi-selection, a record's page, a plain list are,
 * for the toolbar, just different sets of props.
 *
 * **It owns only two things:** the search, which expands into a field across the whole
 * panel, and the ⋯ menu.
 *
 * **Its place is held by sticking to the bottom of the container** (`position: sticky`).
 * In a short container the toolbar stands at its end; in a long scrolling one it holds to
 * the bottom edge of the scrolling area, and at the end it stands after the last row
 * without covering it (WCAG 2.4.11). Put it as the last child of the container it must
 * stay inside.
 *
 * On a phone `AppShell` scrolls the page, and its navigation covers the bottom of the window:
 * there the toolbar sticks to the top of the navigation, by the height the shell gives in
 * `--app-shell-bottom`. In a container that scrolls itself, in a sheet and in a dialog the
 * navigation covers nothing, and the toolbar holds to the edge of the container.
 *
 * The gap to the edge is the inner padding of the layer, not `bottom` of the sticky
 * position: with `bottom`, the browser lifts the toolbar even where it already stands in
 * its place, and at the end of a list it overlapped the last row by exactly the gap.
 *
 * **Nothing wraps or shrinks across the width, the text of the state included.** The width
 * is the caller's responsibility: what is visible and what goes into ⋯, it decides through
 * `actions` and `hiddenActions`. A shrunk text would be cut from its end, and "Selected: 2"
 * would become "Sel…" — losing exactly what it stands there for. The budget of the width:
 * node_modules/@verstat/ui/docs/components/floating-toolbar.md. If the caller still doesn't
 * fit, the middle of the panel scrolls, while "back" and the primary action stay at the
 * edges.
 *
 * The props of `div` and `ref` go to the outer layer, which holds the place; the panel
 * itself, with `role="toolbar"`, is inside it.
 */
export const FloatingToolbar = forwardRef<HTMLDivElement, FloatingToolbarProps>(
	(
		{
			leadingAction,
			status,
			onSearch,
			searchValue = "",
			searchPlaceholder,
			actions = [],
			hiddenActions = [],
			primaryAction,
			label,
			className,
			...props
		},
		ref,
	) => {
		const { t } = useTranslation("ui");
		const [searchOpen, setSearchOpen] = useState(false);
		const [anchor, setAnchor] = useState<HTMLDivElement | null>(null);
		const barRef = useBothRefs<HTMLDivElement>(setAnchor, useToastLandmark("bar"));

		// Looked up at every render, not once: a container may begin to scroll later, such as at
		// another width.
		const [sticksToPage, setSticksToPage] = useState(true);
		useLayoutEffect(() => {
			if (anchor) setSticksToPage(!isInScrollContainer(anchor));
		});

		const hasSearch = onSearch !== undefined;
		const showField = searchOpen && hasSearch;

		// When the field collapses, the focus returns to the magnifier instead of being lost
		// with the field.
		const searchButtonRef = useRef<HTMLButtonElement | null>(null);
		const restoreFocus = useRef(false);
		useEffect(() => {
			if (!showField && restoreFocus.current) {
				restoreFocus.current = false;
				searchButtonRef.current?.focus();
			}
		}, [showField]);

		const reachable = (action: ToolbarAction | undefined): boolean =>
			action !== undefined && action.disabled !== true;
		const keys = [
			...(reachable(leadingAction) ? ["leading"] : []),
			...(hasSearch ? ["search"] : []),
			...actions.flatMap((action, index) => (reachable(action) ? [`action-${index}`] : [])),
			...(hiddenActions.length > 0 ? ["more"] : []),
			...(reachable(primaryAction) ? ["primary"] : []),
		];
		const roving = useRovingFocus(keys);

		const isEmpty =
			!leadingAction &&
			!status &&
			!hasSearch &&
			actions.length === 0 &&
			hiddenActions.length === 0 &&
			!primaryAction;
		if (isEmpty) return null;

		function collapseSearch(): void {
			restoreFocus.current = true;
			setSearchOpen(false);
		}

		function iconButton(key: string, action: ToolbarIconAction): React.ReactElement {
			const button = (
				<IconButton
					key={key}
					label={
						action.badge
							? t("toolbar.withBadge", { label: action.label, count: action.badge })
							: action.label
					}
					icon={action.icon}
					{...stateOf(action)}
					{...roving.itemProps(key)}
				/>
			);
			if (!action.badge) return button;
			return (
				<span key={key} className="relative inline-flex shrink-0">
					{button}
					<span aria-hidden="true">
						<IconCount className="absolute -top-0.5 -right-0.5">
							{action.badge > BADGE_MAX ? `${BADGE_MAX}+` : action.badge}
						</IconCount>
					</span>
				</span>
			);
		}

		function primaryButton(action: ToolbarPrimaryAction): React.ReactElement {
			const text = action.badge
				? t("toolbar.withBadge", { label: action.label, count: action.badge })
				: action.label;
			if (action.iconOnly) {
				return (
					<IconButton
						variant="filled"
						className="ml-1"
						label={text}
						icon={action.icon}
						{...stateOf(action)}
						{...roving.itemProps("primary")}
					/>
				);
			}
			const Icon = action.icon;
			return (
				<Button
					variant="filled"
					className="ml-1 shrink-0"
					{...stateOf(action)}
					icon={Icon && <Icon className="size-4" aria-hidden="true" />}
					{...roving.itemProps("primary")}
				>
					{text}
				</Button>
			);
		}

		const hasMiddle =
			Boolean(status) || hasSearch || actions.length > 0 || hiddenActions.length > 0;

		const searchButton = hasSearch && (
			<span className="relative inline-flex shrink-0">
				<IconButton
					label={
						searchValue ? t("toolbar.searchActive", { value: searchValue }) : t("toolbar.search")
					}
					icon={Search}
					onClick={() => setSearchOpen(true)}
					{...roving.itemProps("search")}
					ref={(node) => {
						searchButtonRef.current = node;
						roving.itemProps("search").ref(node);
					}}
				/>
				{searchValue && (
					<span
						aria-hidden="true"
						className="pointer-events-none absolute right-1.5 top-1.5 size-2 rounded-pill bg-primary ring-2 ring-raised"
					/>
				)}
			</span>
		);

		return (
			<div
				ref={ref}
				className={cn(
					"pointer-events-none sticky z-30 flex justify-center px-2 pt-2 pb-4",
					sticksToPage ? "bottom-[var(--app-shell-bottom,0px)]" : "bottom-0",
					className,
				)}
				{...props}
			>
				<div
					ref={barRef}
					role="toolbar"
					aria-label={label ?? t("toolbar.label")}
					aria-orientation="horizontal"
					onKeyDown={roving.onKeyDown}
					className={cn(
						"pointer-events-auto flex max-w-full items-center gap-1 p-1.5",
						"rounded-container bg-raised text-on-surface shadow-menu",
						showField && "w-full max-w-sm",
					)}
				>
					{showField ? (
						<ToolbarSearchField
							value={searchValue}
							placeholder={searchPlaceholder}
							onChange={(value) => onSearch?.(value)}
							onCollapse={collapseSearch}
						/>
					) : (
						<>
							{leadingAction && iconButton("leading", leadingAction)}
							{hasMiddle && (
								// The middle scrolls; the edges — "back" and the primary action — are
								// fixed: they are what the panel stands for. Scrolling is needed only if
								// the caller didn't fit into the width: the toolbar itself shrinks nothing.
								// A scrolling block clips everything that goes beyond it, vertically too,
								// so the inner padding keeps room for the badge above a button and for the
								// focus ring, and the negative margin restores the layout.
								<div
									className={cn(
										"-m-1 flex min-w-0 items-center gap-1 overflow-x-auto overscroll-x-contain p-1",
										"[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
									)}
								>
									{status && (
										<span
											role="status"
											className="shrink-0 whitespace-nowrap px-2 font-semibold text-body"
										>
											{status}
										</span>
									)}
									{searchButton}
									{actions.map((action, index) => iconButton(`action-${index}`, action))}
									{hiddenActions.length > 0 && (
										<ToolbarOverflowMenu
											actions={hiddenActions}
											triggerProps={roving.itemProps("more")}
										/>
									)}
								</div>
							)}
							{primaryAction && primaryButton(primaryAction)}
						</>
					)}
				</div>
			</div>
		);
	},
);

FloatingToolbar.displayName = "FloatingToolbar";
