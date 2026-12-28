import * as RadixPopover from "@radix-ui/react-popover";
import { useState } from "react";
import { cn } from "../../../utils/cn.js";
import { panelInWindow } from "../../../utils/panel-in-window.js";
import { usePortalContainer } from "../../../utils/use-portal-container.js";
import { MENU_PANEL, PANEL_FITS } from "../../menu/menu-variants.js";

export interface PopoverProps {
	/** Whether the panel is open. The caller holds the state. */
	open: boolean;
	/** The panel asks to open or to close: a press on the activator, a press outside the panel, Escape. */
	onOpenChange: (open: boolean) => void;
	/**
	 * The activator — the element the panel opens from. It must accept a `ref` and the props
	 * of a button: a press on it toggles the panel. Nothing is put around it, so it takes its
	 * place by its own classes, the whole width of a row too.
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
	/**
	 * How high the panel may grow, px. Give it here and not by a class `max-h-*`, which would take the
	 * place of the kit's own bound: the panel is never higher than the room beside the activator.
	 */
	maxHeight?: number;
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
 * **The panel fits into the window.** It is no higher than the room it has, and scrolls when what is
 * inside is higher. For a panel with a title and buttons that stay, make it a column, `flex flex-col`,
 * and let the middle scroll: `min-h-0 flex-1 overflow-y-auto`.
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
	maxHeight,
	className,
}: PopoverProps): React.ReactElement {
	// The anchor node is kept in state, not in a ref: the portal mounts in a commit of its own,
	// and without a re-render the container wouldn't reach it.
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const portalContainer = usePortalContainer(anchor);

	return (
		<RadixPopover.Root open={open} onOpenChange={onOpenChange}>
			<RadixPopover.Trigger ref={setAnchor} asChild>
				{trigger}
			</RadixPopover.Trigger>

			<RadixPopover.Portal container={portalContainer}>
				<RadixPopover.Content
					{...panelInWindow(() => onOpenChange(false))}
					role="dialog"
					aria-label={label}
					side={side}
					align={align}
					sideOffset={sideOffset}
					collisionPadding={8}
					style={
						maxHeight === undefined
							? undefined
							: { maxHeight: `min(${maxHeight}px, var(--radix-popover-content-available-height))` }
					}
					className={cn(
						"z-50",
						PANEL_FITS,
						"overflow-y-auto overscroll-contain",
						MENU_PANEL,
						className,
					)}
				>
					{children}
				</RadixPopover.Content>
			</RadixPopover.Portal>
		</RadixPopover.Root>
	);
}
