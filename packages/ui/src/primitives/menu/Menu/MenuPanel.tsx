import * as RadixPopover from "@radix-ui/react-popover";
import { cn } from "../../../utils/cn.js";
import { panelInWindow } from "../../../utils/panel-in-window.js";
import { usePortalContainer } from "../../../utils/use-portal-container.js";
import { MENU_PANEL, MENU_ROWS, PANEL_FITS } from "../menu-variants.js";
import { MenuList } from "./MenuList.js";
import type { MenuContent, MenuFocus } from "./menu-types.js";

interface MenuPanelProps extends MenuContent {
	/** Any node beside which the menu opens: the panel goes into the window that holds it. */
	anchor: HTMLElement | null;
	focus: MenuFocus;
	onClose: () => void;
	/** Gives the focus back to where it was before the menu. */
	returnFocus: () => void;
	/** The button the menu stands at, where it isn't a trigger of Radix: a press on it isn't one outside. */
	ownButton?: HTMLElement;
	align?: "start" | "center" | "end";
	side?: "top" | "right" | "bottom" | "left";
	sideOffset?: number;
}

/** A menu of a desktop: a panel at a button or at the pointer. Stands inside a `Popover.Root`. Inner. */
export function MenuPanel({
	label,
	items,
	anchor,
	focus,
	onClose,
	returnFocus,
	ownButton,
	...place
}: MenuPanelProps): React.ReactElement {
	const portalContainer = usePortalContainer(anchor);

	return (
		<RadixPopover.Portal container={portalContainer}>
			<RadixPopover.Content
				{...panelInWindow(() => {
					onClose();
					// At once: a window around takes the focus to itself as soon as the menu is gone.
					returnFocus();
				})}
				// The panel has no meaning of its own: the menu in it has.
				role="presentation"
				collisionPadding={8}
				onOpenAutoFocus={(event) => event.preventDefault()}
				onInteractOutside={(event) => {
					if (ownButton?.contains(event.target as Node)) event.preventDefault();
				}}
				onCloseAutoFocus={(event) => {
					event.preventDefault();
					// A press outside has already moved the focus, and a chosen item may have opened a window.
					if (document.activeElement === document.body) returnFocus();
				}}
				className={cn(
					"z-[60] min-w-48 max-w-80 overflow-y-auto overscroll-contain",
					PANEL_FITS,
					MENU_PANEL,
					MENU_ROWS,
				)}
				{...place}
			>
				<MenuList
					label={label}
					items={items}
					focus={focus}
					onClose={() => {
						onClose();
						returnFocus();
					}}
					onChoose={(item) => {
						onClose();
						// Before the action: a window it opens remembers this place, and gives the focus back to it.
						returnFocus();
						item.onSelect();
					}}
				/>
			</RadixPopover.Content>
		</RadixPopover.Portal>
	);
}
