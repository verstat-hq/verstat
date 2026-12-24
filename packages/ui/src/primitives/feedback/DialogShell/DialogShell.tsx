import { forwardRef } from "react";
import { useLayoutMode } from "../../../environment/useLayoutMode.js";
import { BottomSheet } from "../BottomSheet/index.js";
import { Modal, type ModalSize } from "../Modal/index.js";
import type { OverlayAction } from "../overlay-types.js";

/* ================================
 * Types
 * ================================ */

export interface DialogShellProps {
	/** Open or closed */
	open: boolean;
	/** Called on closing */
	onClose: () => void;
	/** Title */
	title?: string;
	/**
	 * Persistent mode: blocks accidental closing.
	 * By default `false`: a window of a choice or of a view closes on Esc, on a click on the
	 * backdrop and on a swipe — there is nothing to lose in it. Forms need the opposite, and
	 * `FormShell` gives it.
	 */
	persistent?: boolean;
	/**
	 * Show the ✕ button.
	 * "auto" shows it with pointer: fine and hides it on touch.
	 */
	showCloseButton?: boolean | "auto";
	/**
	 * Width of the modal (desktop only; on mobile the BottomSheet always takes the full width).
	 * - `sm` — 28rem (448px)
	 * - `md` — 32rem (512px) — **the default**
	 * - `lg` — 40rem (640px)
	 * - `xl` — 48rem (768px)
	 * - `xxl` — 64rem (1024px) — content that reads as a table
	 */
	modalSize?: ModalSize;
	/** Shortcut: the primary button (filled) */
	primaryAction?: OverlayAction;
	/** Shortcut: the secondary button (text) */
	secondaryAction?: OverlayAction;
	/** The actions, whole, of the caller's own (overrides the shortcuts) */
	actions?: React.ReactNode;
	/**
	 * Called when the exit animation has finished.
	 * `useOverlayState` uses it to unmount.
	 */
	onExited?: () => void;
	/** Content */
	children: React.ReactNode;
}

/* ================================
 * Component
 * ================================ */

/**
 * DialogShell — the adaptive shell of a dialog: `Modal` on a desktop, `BottomSheet` on
 * mobile.
 *
 * The choice is made by the layout mode of the environment, `useLayoutMode()` — the same rule
 * as in `AppShell` and `Select`: if the shell of the application is that of a phone, and a
 * select on this screen opens a sheet, the dialog opens one too.
 *
 * The shell doesn't know its content: a choice from a list, a view, a confirmation with
 * details. A form is its special case, `FormShell`: it adds being non-dismissible by
 * default and an alert about a failed submission.
 *
 * The preview of an entity doesn't belong here: on a desktop it opens as a panel on the
 * right, not as a modal, and lives in `PreviewShell`.
 *
 * @example
 * const picker = useOverlayState();
 *
 * {picker.canRender && (
 *   <DialogShell
 *     open={picker.isActive}
 *     onClose={picker.close}
 *     onExited={picker.onExited}
 *     title={title}
 *   >
 *     <CandidateList onPick={handlePick} />
 *   </DialogShell>
 * )}
 */
export const DialogShell = forwardRef<HTMLDivElement, DialogShellProps>(
	({ modalSize, children, ...props }, ref) => {
		const isMobile = useLayoutMode() === "mobile";

		if (isMobile) {
			return (
				<BottomSheet ref={ref} {...props}>
					{children}
				</BottomSheet>
			);
		}

		return (
			<Modal ref={ref} size={modalSize} {...props}>
				{children}
			</Modal>
		);
	},
);

DialogShell.displayName = "DialogShell";
