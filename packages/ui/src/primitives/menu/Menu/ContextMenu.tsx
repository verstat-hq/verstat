import { Slot } from "@radix-ui/react-slot";
import { useState } from "react";
import { MenuAt } from "./MenuAt.js";
import { beforeContextMenu, type MenuPlace, takeContextMenu } from "./menu-place.js";
import type { MenuContent } from "./menu-types.js";

export interface ContextMenuProps extends MenuContent {
	/**
	 * What is right-clicked: one element, such as a card. It must accept the handlers of a native
	 * element. Nothing is put around it.
	 */
	children: React.ReactElement;
	/** The menu has opened or is closing: to light the record it belongs to. */
	onOpenChange?: (open: boolean) => void;
}

/**
 * A menu at the pointer, by a right click, or at the element that has the focus, by the key of the
 * menu.
 *
 * Nothing on the screen says that it is there, and a finger has no right click: give the same `items`
 * to a `Menu` with a button too. In a table it is `rowMenu` that does both.
 *
 * @example
 * <ContextMenu {...clientMenu}>
 *   <Card>… <Menu {...clientMenu} trigger={<IconButton icon={Ellipsis} label="Actions" />} /></Card>
 * </ContextMenu>
 */
export function ContextMenu({
	label,
	items,
	children,
	onOpenChange,
}: ContextMenuProps): React.ReactElement {
	const [place, setPlace] = useState<MenuPlace | null>(null);

	return (
		<>
			<Slot
				onPointerDownCapture={beforeContextMenu}
				onContextMenu={(event: React.MouseEvent<HTMLElement>) => {
					const next = takeContextMenu(event, event.currentTarget);
					if (!next) return;
					setPlace(next);
					onOpenChange?.(true);
				}}
			>
				{children}
			</Slot>
			<MenuAt
				menu={place && { label, items, place }}
				onClose={() => {
					setPlace(null);
					onOpenChange?.(false);
				}}
			/>
		</>
	);
}
