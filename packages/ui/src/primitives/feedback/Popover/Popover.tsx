import * as RadixPopover from "@radix-ui/react-popover";
import { useState } from "react";
import { cn } from "../../../utils/cn.js";
import { usePortalContainer } from "../../../utils/use-portal-container.js";

export interface PopoverProps {
	/** Whether the panel is open. The caller holds the state. */
	open: boolean;
	/** The panel asks to open or to close: a press on the activator, a press outside the panel, Escape. */
	onOpenChange: (open: boolean) => void;
	/**
	 * The activator — the element the panel opens from. It must accept a `ref` and the props
	 * of a button: a press on it toggles the panel.
	 */
	trigger: React.ReactElement;
	/** The accessible name of the panel — what panel it is. The caller gives the text. */
	label: string;
	/** The content of the panel. */
	children: React.ReactNode;
	/** Which edge of the panel is aligned with the activator. */
	align?: "start" | "center" | "end";
	/** On which side of the activator the panel opens. */
	side?: "top" | "right" | "bottom" | "left";
	/** The gap between the activator and the panel, px. */
	sideOffset?: number;
	/** Classes of the panel: the caller sets its size and its inner padding. */
	className?: string;
}

/**
 * A popup panel at an activator: a surface that opens next to an element and closes on a
 * press outside or on Escape.
 *
 * Only a shell: what is inside, how much room it takes and when it is open is decided by the
 * caller. The panel isn't modal: the page under it stays alive.
 *
 * The portal goes into the content of the nearest modal (`usePortalContainer`): a panel sent
 * into `body` from under a sheet or a dialog would stop scrolling.
 */
export function Popover({
	open,
	onOpenChange,
	trigger,
	label,
	children,
	align = "start",
	side = "bottom",
	sideOffset = 6,
	className,
}: PopoverProps): React.ReactElement {
	// The anchor node is kept in state, not in a ref: the portal mounts in a commit of its own,
	// and without a re-render the container wouldn't reach it.
	const [anchor, setAnchor] = useState<HTMLSpanElement | null>(null);
	const portalContainer = usePortalContainer(anchor);

	return (
		<RadixPopover.Root open={open} onOpenChange={onOpenChange}>
			<span ref={setAnchor} className="inline-flex">
				<RadixPopover.Trigger asChild>{trigger}</RadixPopover.Trigger>
			</span>

			<RadixPopover.Portal container={portalContainer}>
				<RadixPopover.Content
					role="dialog"
					aria-label={label}
					side={side}
					align={align}
					sideOffset={sideOffset}
					collisionPadding={8}
					className={cn(
						"z-50 rounded-container border border-outline-variant bg-surface text-on-surface shadow-elevation-3",
						"outline-none animate-in fade-in-0 zoom-in-95",
						"data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
						className,
					)}
				>
					{children}
				</RadixPopover.Content>
			</RadixPopover.Portal>
		</RadixPopover.Root>
	);
}
