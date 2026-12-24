import * as Dialog from "@radix-ui/react-dialog";
import { useTranslation } from "@verstat/i18n";
import { X } from "lucide-react";
import { forwardRef, useCallback, useEffect, useId, useRef, useState } from "react";
import { pressable } from "../../../press/index.js";
import { cn } from "../../../utils/cn.js";
import { useHasPointerFine } from "../../../utils/use-has-pointer-fine.js";
import { IconButton } from "../../actions/IconButton/index.js";
import type { OverlayAction } from "../overlay-types.js";

/* ================================
 * Types
 * ================================ */

/** Preset sizes (widths) of the modal */
export type ModalSize = "sm" | "md" | "lg" | "xl" | "xxl";

/** The sizes mapped to CSS width classes */
const SIZE_CLASS: Record<ModalSize, string> = {
	sm: "w-[min(28rem,calc(100%-2*1rem))]",
	md: "w-[min(32rem,calc(100%-2*1rem))]",
	lg: "w-[min(40rem,calc(100%-2*1rem))]",
	xl: "w-[min(48rem,calc(100%-2*1rem))]",
	/**
	 * 64rem — for content that **reads as a table** rather than being filled in as a form: a
	 * table of six columns collapses into wrapped lines at 48rem, and the table stops being a
	 * table.
	 *
	 * Forms don't need this size: a field doesn't get handier wider than 48rem.
	 */
	xxl: "w-[min(64rem,calc(100%-2*1rem))]",
};

export interface ModalProps {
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
	 * In persistent mode "auto" hides the button.
	 */
	showCloseButton?: boolean | "auto";
	/**
	 * Width of the modal.
	 * - `sm` — 28rem (448px) — compact forms
	 * - `md` — 32rem (512px) — **the default**
	 * - `lg` — 40rem (640px) — forms with a grid of two columns
	 * - `xl` — 48rem (768px) — complex forms with a lot of content
	 * - `xxl` — 64rem (1024px) — content that reads as a table
	 */
	size?: ModalSize;
	/** Shortcut: the primary button (filled) */
	primaryAction?: OverlayAction;
	/** Shortcut: the secondary button (text) */
	secondaryAction?: OverlayAction;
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
 * Modal — a modal container for a desktop.
 * Its contract mirrors BottomSheet: the same names of props let DialogShell, and FormShell
 * through it, switch between Modal and BottomSheet without conversions.
 *
 * Built on `@radix-ui/react-dialog`:
 * - a focus trap, and the focus returns to the activator on closing
 * - the scrolling of the background is blocked
 * - Esc and a click on the backdrop close it only with `persistent: false`
 * - `role="dialog"`, `aria-modal`, the title linked through `aria-labelledby`
 * - animations of the entry and the exit
 * - stacking (nested modals work out of the box)
 *
 * @example
 * <Modal open={isOpen} onClose={() => setIsOpen(false)} title="Edit the record">
 *   <form>...</form>
 * </Modal>
 */
const Modal = forwardRef<HTMLDivElement, ModalProps>(
	(
		{
			open,
			onClose,
			title,
			persistent = false,
			showCloseButton = "auto",
			size = "md",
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

		// auto + persistent → the ✕ is hidden (no point in showing a button that can't be used)
		const shouldShowCloseButton =
			showCloseButton === "auto" ? hasPointerFine && !persistent : showCloseButton;

		/* --------------------------------
		 * The shake animation on an attempt to close a persistent modal
		 * -------------------------------- */

		const [isShaking, setIsShaking] = useState(false);
		const [hasShaken, setHasShaken] = useState(false);
		const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

		useEffect(() => {
			if (open) {
				setHasShaken(false);
			}
		}, [open]);

		const triggerShake = useCallback(() => {
			// Reset the current timer when triggered again
			if (shakeTimerRef.current) {
				clearTimeout(shakeTimerRef.current);
			}
			setHasShaken(true);
			setIsShaking(true);
			shakeTimerRef.current = setTimeout(() => {
				setIsShaking(false);
				shakeTimerRef.current = null;
			}, 400);
		}, []);

		/* --------------------------------
		 * onExited — called after the exit animation (200ms)
		 * useEffect + setTimeout is more reliable than onAnimationEnd:
		 * Radix Dialog may unmount the Portal before the animationend event fires
		 * -------------------------------- */

		const onExitedRef = useRef(onExited);
		onExitedRef.current = onExited;
		const prevOpenRef = useRef(open);

		useEffect(() => {
			// Detect the change of open from true to false
			if (prevOpenRef.current && !open) {
				const timer = setTimeout(() => {
					onExitedRef.current?.();
				}, 220); // a little more than duration-200 (200ms)
				prevOpenRef.current = open;
				return () => clearTimeout(timer);
			}
			prevOpenRef.current = open;
		}, [open]);

		/* --------------------------------
		 * Handlers of closing
		 * -------------------------------- */

		const handleOpenChange = (newOpen: boolean) => {
			if (!newOpen) {
				if (persistent) return;
				onClose();
			}
		};

		/** Blocks closing on a click outside the container in persistent mode, and shakes */
		const handleInteractOutside = (e: Event) => {
			if (persistent) {
				e.preventDefault();
				triggerShake();
			}
		};

		/** Blocks closing on Esc in persistent mode, and shakes */
		const handleEscapeKeyDown = (e: KeyboardEvent) => {
			if (persistent) {
				e.preventDefault();
				triggerShake();
			}
		};

		const handleCloseClick = () => {
			if (persistent) return;
			onClose();
		};

		/* --------------------------------
		 * Rendering of the actions (mirrors BottomSheet)
		 * -------------------------------- */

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
								"px-6 h-10 rounded-control text-sm font-semibold transition-all duration-200 cursor-pointer",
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
								"px-6 h-10 rounded-control text-sm font-semibold transition-all duration-200 cursor-pointer",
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
			<Dialog.Root open={open} onOpenChange={handleOpenChange}>
				<Dialog.Portal>
					{/* The overlay (the dimmed background) */}
					<Dialog.Overlay
						className={cn(
							"fixed inset-0 z-50 bg-scrim",
							"data-[state=open]:animate-in data-[state=open]:fade-in-0",
							"data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
							"duration-200",
						)}
					/>

					{/* The container: the title, the content and the actions, one under another */}
					<Dialog.Content
						ref={ref}
						onPointerDownOutside={handleInteractOutside}
						onInteractOutside={handleInteractOutside}
						onEscapeKeyDown={handleEscapeKeyDown}
						aria-describedby={undefined}
						className={cn(
							// Positioning: the center of the screen
							"fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50",
							// Size
							SIZE_CLASS[size],
							// The look of the surface
							"flex flex-col bg-surface-container-low rounded-container shadow-elevation-4 outline-none",
							// The limit of the height
							"max-h-[85vh]",
							// Entry animations (off after a shake, so that they don't restart when modal-shake is removed)
							!hasShaken &&
								"data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
							// Exit animations
							"data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
							"duration-200",
							// The shake animation on an attempt to close a persistent modal
							isShaking && "animate-[modal-shake_0.4s_ease-in-out]",
						)}
					>
						{/* The title, with the ✕ in its row */}
						{(title || shouldShowCloseButton) && (
							<div className="flex items-center justify-between gap-3 px-6 pt-6 pb-4 shrink-0">
								{title ? (
									// It breaks, never cut: a title may be a question, with a name typed by a person
									// in it, and a link in a name is one long word
									<Dialog.Title
										id={titleId}
										className="text-lg font-semibold text-on-surface wrap-anywhere"
									>
										{title}
									</Dialog.Title>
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
						    description, there is no padding of it either. */}
						<div className="flex-1 overflow-y-auto overscroll-contain px-6 not-empty:pb-6">
							{children}
						</div>

						{/* The actions */}
						{hasActions && (
							<div className="shrink-0 px-6 pt-4 pb-6 border-t border-outline-variant">
								{renderActions()}
							</div>
						)}
					</Dialog.Content>
				</Dialog.Portal>

				{/* Keyframes of the shake animation (injected once) */}
				<style>{SHAKE_KEYFRAMES}</style>
			</Dialog.Root>
		);
	},
);

Modal.displayName = "Modal";

/* ================================
 * Spinner — built in for the buttons (mirrors BottomSheet)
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

/* ================================
 * Shake keyframes
 * ================================ */

const SHAKE_KEYFRAMES = `
@keyframes modal-shake {
  0%, 100% { transform: translateX(0) rotate(0deg); }
  15% { transform: translateX(-4px) rotate(-0.5deg); }
  30% { transform: translateX(4px) rotate(0.5deg); }
  45% { transform: translateX(-3px) rotate(-0.3deg); }
  60% { transform: translateX(3px) rotate(0.3deg); }
  75% { transform: translateX(-1px) rotate(0deg); }
  90% { transform: translateX(1px) rotate(0deg); }
}
`;

export { Modal };
