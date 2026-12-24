import { useTranslation } from "@verstat/i18n";
import { X } from "lucide-react";
import { createContext, forwardRef, useContext, useId, useImperativeHandle, useRef } from "react";
import { Drawer } from "vaul";
import { pressable } from "../../../press/index.js";
import { cn } from "../../../utils/cn.js";
import { useHasPointerFine } from "../../../utils/use-has-pointer-fine.js";
import { IconButton } from "../../actions/IconButton/index.js";
import { useExited } from "../use-exited.js";
import { useReturnFocus } from "../use-return-focus.js";
import { useKeyboardAvoidance } from "./use-keyboard-avoidance.js";

/* ================================
 * Nesting
 * ================================ */

/**
 * The mark "we are already inside a sheet". The sheet itself sets it around its content, so
 * any sheet opened from a form inside another one learns about the nesting by itself — the
 * caller passes nothing (otherwise the nesting would have to be remembered at every place
 * that opens a sheet, and a forgotten prop would break the parent silently).
 *
 * The context is about sheets only, not about overlays in general: `Drawer.NestedRoot`
 * requires a parent `Drawer`, and turning it on inside a modal would crash vaul.
 */
const InsideBottomSheetContext = createContext(false);

/** How long vaul moves the sheet out, ms: its styles, `slideToBottom` for 0.5 s. */
const EXIT_DURATION = 500;

/* ================================
 * Types
 * ================================ */

/** A shortcut for a standard button among the actions */
interface BottomSheetAction {
	/** Text of the button */
	label: string;
	/** Called on a press */
	onClick: () => void;
	/** Loading state */
	loading?: boolean;
	/** Disabled */
	disabled?: boolean;
}

interface BottomSheetProps {
	/** Open or closed */
	open: boolean;
	/** Called on closing */
	onClose: () => void;
	/** Title */
	title?: string;
	/**
	 * Persistent mode: blocks every way of closing.
	 * Closing is possible only programmatically, through onClose.
	 */
	persistent?: boolean;
	/**
	 * Show the ✕ button.
	 * "auto" shows it with pointer: fine and hides it on touch.
	 */
	showCloseButton?: boolean | "auto";
	/** Shortcut: the primary button (filled) */
	primaryAction?: BottomSheetAction;
	/** Shortcut: the secondary button (text) */
	secondaryAction?: BottomSheetAction;
	/** The actions, whole, of the caller's own (overrides the shortcuts) */
	actions?: React.ReactNode;
	/**
	 * Called when the exit animation has finished.
	 * `useOverlayState` uses it to unmount the component.
	 */
	onExited?: () => void;
	/** Content */
	children: React.ReactNode;
}

/* ================================
 * Component
 * ================================ */

/**
 * BottomSheet — a mobile modal container that slides up from the bottom of the screen.
 * Built on the `vaul` library.
 *
 * @example
 * <BottomSheet open={isOpen} onClose={() => setIsOpen(false)} title="Choose an option">
 *   <ul>{options.map(o => <li key={o.id}>{o.name}</li>)}</ul>
 * </BottomSheet>
 */
const BottomSheet = forwardRef<HTMLDivElement, BottomSheetProps>(
	(
		{
			open,
			onClose,
			title,
			persistent = false,
			showCloseButton = "auto",
			primaryAction,
			secondaryAction,
			actions,
			onExited,
			children,
		},
		ref,
	) => {
		const { t } = useTranslation("ui");
		const titleId = useId();
		const hasPointerFine = useHasPointerFine();

		const sheetRef = useRef<HTMLDivElement>(null);
		const contentRef = useRef<HTMLDivElement>(null);
		useImperativeHandle(ref, () => sheetRef.current as HTMLDivElement);
		useKeyboardAvoidance(sheetRef, contentRef, open);
		useExited(open, onExited, EXIT_DURATION);
		const returnFocus = useReturnFocus(open);

		// A sheet inside a sheet is vaul's NestedRoot: it moves the parent back and scales it
		// down, keeping it mounted, so that a parent form doesn't lose what was entered.
		const isNested = useContext(InsideBottomSheetContext);
		const DrawerRoot = isNested ? Drawer.NestedRoot : Drawer.Root;

		const shouldShowCloseButton =
			showCloseButton === "auto" ? hasPointerFine && !persistent : showCloseButton;

		const handleOpenChange = (newOpen: boolean) => {
			if (!newOpen) {
				if (persistent) return;
				onClose();
			}
		};

		const handleCloseClick = () => {
			if (persistent) return;
			onClose();
		};

		const hasActions = actions || primaryAction || secondaryAction;

		function renderActions(): React.ReactNode {
			if (actions) return actions;
			if (!primaryAction && !secondaryAction) return null;

			return (
				<div className="flex gap-3 justify-end">
					{secondaryAction && (
						<button
							type="button"
							{...pressable("button")}
							onClick={secondaryAction.onClick}
							disabled={secondaryAction.disabled || secondaryAction.loading}
							className={cn(
								"px-6 h-10 rounded-control text-sm font-semibold transition-all duration-200",
								"text-primary bg-transparent hover:bg-primary/8",
								"disabled:opacity-[0.38] disabled:pointer-events-none",
							)}
						>
							{secondaryAction.loading ? <Spinner /> : secondaryAction.label}
						</button>
					)}
					{primaryAction && (
						<button
							type="button"
							{...pressable("button")}
							onClick={primaryAction.onClick}
							disabled={primaryAction.disabled || primaryAction.loading}
							className={cn(
								"px-6 h-10 rounded-control text-sm font-semibold transition-all duration-200",
								"bg-primary text-on-primary shadow-elevation-1 hover:shadow-elevation-2",
								"disabled:opacity-[0.38] disabled:pointer-events-none",
							)}
						>
							{primaryAction.loading ? <Spinner /> : primaryAction.label}
						</button>
					)}
				</div>
			);
		}

		return (
			<DrawerRoot
				open={open}
				onOpenChange={handleOpenChange}
				dismissible={!persistent}
				// No `onClose`: vaul calls it as the sheet starts to close, and not at all when
				// `open` is taken away from the code. Besides, a nested sheet needs its own.
				// useKeyboardAvoidance keeps the sheet clear of the keyboard: vaul's own
				// adjustment takes the sheet beyond the top of the screen on iOS 26.
				repositionInputs={false}
			>
				<Drawer.Portal>
					<Drawer.Overlay className="fixed inset-0 z-50 bg-scrim transition-opacity duration-300" />
					<Drawer.Content
						ref={sheetRef}
						className={cn(
							"fixed bottom-0 left-0 right-0 z-50 flex flex-col outline-none",
							"bg-surface-container-low rounded-t-container shadow-elevation-4",
							"max-h-[80vh]",
						)}
						aria-describedby={undefined}
						onCloseAutoFocus={returnFocus}
					>
						{/* Drag Handle */}
						<div className="flex justify-center py-3 shrink-0">
							<Drawer.Handle className="w-8 h-1 rounded-pill bg-on-surface-variant/40 cursor-grab active:cursor-grabbing touch-none" />
						</div>

						{/* The title, with the ✕ in its row */}
						{(title || shouldShowCloseButton) && (
							<div className="flex items-center justify-between gap-3 px-4 pb-3 shrink-0">
								{title ? (
									// It breaks, never cut: a title may be a question, with a name typed by a person
									// in it, and a link in a name is one long word
									<Drawer.Title
										id={titleId}
										className="text-lg font-semibold text-on-surface wrap-anywhere"
									>
										{title}
									</Drawer.Title>
								) : (
									shouldShowCloseButton && <div />
								)}
								{shouldShowCloseButton && (
									<IconButton
										label={t("close")}
										icon={X}
										size="sm"
										onClick={handleCloseClick}
										disabled={persistent}
									/>
								)}
							</div>
						)}

						{/* The content. It scrolls, and its padding with it: below as much as at the sides, with
						    actions and without. Where there is no content, as in a question without a
						    description, there is no padding of it either. Without actions, the content is the
						    last part of the sheet, at the edge of the screen: its padding is no less than the
						    safe area. */}
						<div
							ref={contentRef}
							className={cn(
								"flex-1 overflow-y-auto overscroll-contain px-4",
								hasActions ? "not-empty:pb-4" : "pb-[max(1rem,env(safe-area-inset-bottom))]",
							)}
						>
							<InsideBottomSheetContext.Provider value={true}>
								{children}
							</InsideBottomSheetContext.Provider>
						</div>

						{/* The actions */}
						{hasActions && (
							<div
								className="shrink-0 px-4 pt-3 pb-4 border-t border-outline-variant"
								style={{
									paddingBottom: "max(1rem, env(safe-area-inset-bottom, 1rem))",
								}}
							>
								{renderActions()}
							</div>
						)}
					</Drawer.Content>
				</Drawer.Portal>
			</DrawerRoot>
		);
	},
);

BottomSheet.displayName = "BottomSheet";

/* ================================
 * Spinner — built in for the buttons
 * ================================ */

function Spinner(): React.ReactElement {
	return (
		<svg
			className="animate-spin h-4 w-4"
			xmlns="http://www.w3.org/2000/svg"
			fill="none"
			viewBox="0 0 24 24"
			aria-hidden="true"
		>
			<circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
			<path
				className="opacity-75"
				fill="currentColor"
				d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
			/>
		</svg>
	);
}

export { BottomSheet, type BottomSheetAction, type BottomSheetProps };
