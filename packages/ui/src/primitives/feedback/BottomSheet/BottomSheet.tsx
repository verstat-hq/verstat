import { useTranslation } from "@verstat/i18n";
import { X } from "lucide-react";
import { createContext, forwardRef, useContext, useId, useImperativeHandle, useRef } from "react";
import { Drawer } from "vaul";
import { cn } from "../../../utils/cn.js";
import { useUnderPanel } from "../../../utils/panel-in-window.js";
import { useHasPointerFine } from "../../../utils/use-has-pointer-fine.js";
import { IconButton } from "../../actions/IconButton/index.js";
import { OverlayActions } from "../OverlayActions.js";
import { useToastLandmark } from "../Toast/toast-place.js";
import { useExited } from "../use-exited.js";
import { useReturnFocus } from "../use-return-focus.js";
import { WINDOW_GROUND } from "../window-ground.js";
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

/** How long the sheet moves out, ms: `duration-near`, by the block "The way of a sheet" of the kit's CSS. */
const EXIT_DURATION = 160;

/** How a sheet that was swiped and left open goes back to its place: as vaul brings back a short swipe. */
const SWIPE_BACK = "0.5s cubic-bezier(0.32, 0.72, 0, 1)";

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

		const { windowRef: sheetRef, unlessUnderPanel } = useUnderPanel(open);
		const contentRef = useRef<HTMLDivElement>(null);
		useImperativeHandle(ref, () => sheetRef.current as HTMLDivElement);
		useKeyboardAvoidance(sheetRef, contentRef, open);
		useExited(open, onExited, EXIT_DURATION);
		const returnFocus = useReturnFocus(open);
		const actionsRef = useToastLandmark("bar");

		// A sheet inside a sheet is vaul's NestedRoot: it moves the parent back and scales it
		// down, keeping it mounted, so that a parent form doesn't lose what was entered.
		const isNested = useContext(InsideBottomSheetContext);
		const DrawerRoot = isNested ? Drawer.NestedRoot : Drawer.Root;

		const shouldShowCloseButton =
			showCloseButton === "auto" ? hasPointerFine && !persistent : showCloseButton;

		/**
		 * vaul leaves the focus on the page under the sheet, where the keyboard and a screen reader go
		 * on. The sheet itself takes it, and not its first field: a field would raise the keyboard of
		 * the phone over the sheet. A field that asked for the focus by `autoFocus` keeps it.
		 */
		const takeFocus = () => {
			const sheet = sheetRef.current;
			if (sheet && !sheet.contains(document.activeElement)) sheet.focus({ preventScroll: true });
		};

		const overlayRef = useRef<HTMLDivElement>(null);
		const isOpen = useRef(open);
		isOpen.current = open;

		/**
		 * The caller may leave the sheet open after a swipe: a form with something entered asks first.
		 * vaul leaves such a sheet where the finger did, half out of the screen, so it is brought back.
		 */
		const returnIfOpen = () => {
			requestAnimationFrame(() => {
				const sheet = sheetRef.current;
				if (!isOpen.current || !sheet?.style.transform) return;
				sheet.style.transition = `transform ${SWIPE_BACK}`;
				sheet.style.transform = "translate3d(0, 0, 0)";
				if (overlayRef.current) {
					overlayRef.current.style.transition = `opacity ${SWIPE_BACK}`;
					overlayRef.current.style.opacity = "1";
				}
			});
		};

		const handleOpenChange = (newOpen: boolean) => {
			if (!newOpen) {
				if (persistent) return;
				onClose();
				returnIfOpen();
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

			return <OverlayActions primary={primaryAction} secondary={secondaryAction} />;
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
					<Drawer.Overlay ref={overlayRef} className="fixed inset-0 z-50 bg-scrim" />
					<Drawer.Content
						ref={sheetRef}
						className={cn(
							"fixed bottom-0 left-0 right-0 z-50 flex flex-col outline-none",
							"rounded-t-container shadow-window",
							WINDOW_GROUND,
							"max-h-[80vh]",
						)}
						aria-describedby={undefined}
						onPointerDownOutside={unlessUnderPanel()}
						onEscapeKeyDown={unlessUnderPanel()}
						onOpenAutoFocus={takeFocus}
						onCloseAutoFocus={returnFocus}
					>
						{/* Drag Handle */}
						<div className="flex justify-center py-3 shrink-0">
							<Drawer.Handle className="h-1 w-9 cursor-grab touch-none rounded-pill active:cursor-grabbing" />
						</div>

						{/* The title, with the ✕ in its row */}
						{(title || shouldShowCloseButton) && (
							<div className="flex items-center justify-between gap-3 px-4 pb-3 shrink-0">
								{title ? (
									// It breaks, never cut: a title may be a question, with a name typed by a person
									// in it, and a link in a name is one long word
									<Drawer.Title
										id={titleId}
										className="font-title text-window-title text-on-surface wrap-anywhere"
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
						    safe area. A content that scrolls by itself and is alone here, `data-fills`, takes the
						    height there is, also over the keyboard: otherwise one scroll would be in another. */}
						<div
							ref={contentRef}
							className={cn(
								"flex-1 overflow-y-auto overscroll-contain px-4",
								"has-[>[data-fills]:only-child]:flex has-[>[data-fills]:only-child]:flex-col",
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
								ref={actionsRef}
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

export { BottomSheet, type BottomSheetAction, type BottomSheetProps };
