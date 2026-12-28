import * as Dialog from "@radix-ui/react-dialog";
import { useTranslation } from "@verstat/i18n";
import { X } from "lucide-react";
import { useId } from "react";
import { cn } from "../../../utils/cn.js";
import { useUnderPanel } from "../../../utils/panel-in-window.js";
import { useHasPointerFine } from "../../../utils/use-has-pointer-fine.js";
import { IconButton } from "../../actions/IconButton/index.js";
import { useToastLandmark } from "../Toast/toast-place.js";
import { useExited } from "../use-exited.js";
import { useReturnFocus } from "../use-return-focus.js";
import { WINDOW_GROUND } from "../window-ground.js";

export interface SideDrawerProps {
	open: boolean;
	onClose: () => void;
	title?: string;
	/** A row under the title: the controls of a record, a meta line. It stays in place with the title. */
	header?: React.ReactNode;
	/** The actions. A preview has only the way to the passport there; its controls are at the top. */
	footer?: React.ReactNode;
	/** Called after the exit animation; `useOverlayState` unmounts the content with it. */
	onExited?: () => void;
	children: React.ReactNode;
}

/**
 * A panel that slides in from the right — the desktop shell of a preview.
 *
 * It differs from `Modal` not in its position but in its purpose. A modal **interrupts**: it
 * is in the center, and while it is open nothing else exists — right for a form with unsaved
 * data. A preview doesn't interrupt but shows: the list behind it stays visible, and the
 * person goes through the records without losing the context.
 *
 * So there is no `persistent` here: the panel always closes on a click on the backdrop and
 * on Esc. There is nothing to lose. With a panel open in it, such as a menu, only the panel does.
 *
 * The panel has no mobile variant — there it is a Bottom Sheet; `PreviewShell` makes the
 * choice.
 */
export function SideDrawer({
	open,
	onClose,
	title,
	header,
	footer,
	onExited,
	children,
}: SideDrawerProps): React.ReactElement {
	const { t } = useTranslation("ui");
	const titleId = useId();
	const hasPointerFine = useHasPointerFine();

	useExited(open, onExited, 160); // it goes by `duration-near`
	const returnFocus = useReturnFocus(open);
	const { windowRef, unlessUnderPanel } = useUnderPanel(open);
	const footerRef = useToastLandmark("bar");

	return (
		<Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
			<Dialog.Portal>
				<Dialog.Overlay
					className={cn(
						"fixed inset-0 z-50 bg-scrim",
						"data-[state=open]:animate-in data-[state=open]:fade-in-0",
						"data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
						"duration-near ease-linear",
					)}
				/>

				<Dialog.Content
					ref={windowRef}
					aria-describedby={undefined}
					onPointerDownOutside={unlessUnderPanel()}
					onEscapeKeyDown={unlessUnderPanel()}
					onCloseAutoFocus={returnFocus}
					className={cn(
						"fixed inset-y-0 right-0 z-50 w-[min(30rem,100vw)]",
						"flex flex-col shadow-window outline-none",
						WINDOW_GROUND,
						"data-[state=open]:animate-in data-[state=open]:slide-in-from-right",
						"data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right",
						"duration-far ease-enter data-[state=closed]:duration-near data-[state=closed]:ease-exit",
					)}
				>
					{/* The title, with the ✕ in its row and the `header` under it */}
					<div className="shrink-0 px-6 pt-6 pb-4">
						<div className="flex items-start justify-between gap-3">
							{title ? (
								// It breaks, never cut: a title may hold a name typed by a person, and a link in
								// a name is one long word
								<Dialog.Title
									id={titleId}
									className="font-title text-window-title text-on-surface wrap-anywhere"
								>
									{title}
								</Dialog.Title>
							) : (
								<div />
							)}
							{hasPointerFine && (
								<IconButton label={t("close")} icon={X} size="sm" onClick={onClose} />
							)}
						</div>
						{header}
					</div>

					{/* The content. It scrolls, and its padding with it: below as much as at the sides, with
					    actions and without. Drawn even when empty: it holds the actions at the bottom. */}
					<div className="flex-1 overflow-y-auto overscroll-contain px-6 not-empty:pb-6">
						{children}
					</div>

					{/* The actions */}
					{footer && (
						<div
							ref={footerRef}
							className="shrink-0 px-6 pt-4 pb-6 border-t border-outline-variant"
						>
							{footer}
						</div>
					)}
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
