import * as Dialog from "@radix-ui/react-dialog";
import { useTranslation } from "@verstat/i18n";
import { X } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { cn } from "../../../utils/cn.js";
import { useHasPointerFine } from "../../../utils/use-has-pointer-fine.js";
import { IconButton } from "../../actions/IconButton/index.js";

export interface SideDrawerProps {
	open: boolean;
	onClose: () => void;
	title?: string;
	/** A row under the title: actions, a meta line. Sticks together with the header. */
	header?: React.ReactNode;
	/** The footer. A preview has only the way to the passport there; the controls are at the top. */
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
 * on Esc. There is nothing to lose.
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

	// onExited on a timer, not on animationend: Radix manages to unmount the portal before
	// the event — the same reason and the same solution as in `Modal`.
	const onExitedRef = useRef(onExited);
	onExitedRef.current = onExited;
	const prevOpenRef = useRef(open);

	useEffect(() => {
		if (prevOpenRef.current && !open) {
			const timer = setTimeout(() => onExitedRef.current?.(), 320);
			prevOpenRef.current = open;
			return () => clearTimeout(timer);
		}
		prevOpenRef.current = open;
	}, [open]);

	return (
		<Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
			<Dialog.Portal>
				<Dialog.Overlay
					className={cn(
						"fixed inset-0 z-50 bg-scrim",
						"data-[state=open]:animate-in data-[state=open]:fade-in-0",
						"data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
						"duration-300",
					)}
				/>

				<Dialog.Content
					aria-describedby={undefined}
					className={cn(
						"fixed inset-y-0 right-0 z-50 w-[min(30rem,100vw)]",
						"flex flex-col bg-surface-container-low shadow-elevation-4 outline-none",
						"data-[state=open]:animate-in data-[state=open]:slide-in-from-right",
						"data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right",
						"duration-300",
					)}
				>
					<div className="shrink-0 px-6 pt-6 pb-4">
						<div className="flex items-start justify-between gap-3">
							{title ? (
								// A title often holds a name typed by a person: a link in it is one long word
								<Dialog.Title
									id={titleId}
									className="text-lg font-semibold text-on-surface wrap-anywhere"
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

					{/* With a footer, the space above its line is inside the scroll, as in `Modal`. */}
					<div
						className={cn(
							"flex-1 overflow-y-auto overscroll-contain px-6",
							footer && "not-empty:pb-4",
						)}
					>
						{children}
					</div>

					{footer && (
						<div className="shrink-0 px-6 pt-4 pb-6 border-t border-outline-variant">{footer}</div>
					)}
					{!footer && <div className="shrink-0 pb-6" />}
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
