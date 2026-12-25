import * as RadixPopover from "@radix-ui/react-popover";
import { Slot } from "@radix-ui/react-slot";
import { useState } from "react";
import { usePhoneLayout } from "../../../environment/usePhoneLayout.js";
import { useOverlayState } from "../../../utils/use-overlay-state.js";
import { MenuPanel } from "./MenuPanel.js";
import { MenuSheet } from "./MenuSheet.js";
import type { MenuContent, MenuFocus } from "./menu-types.js";

export interface MenuProps extends MenuContent {
	/**
	 * The button the menu opens from. It must accept a `ref` and the props of a button. Nothing is put
	 * around it.
	 */
	trigger: React.ReactElement;
	/** Which edge of the panel is aligned with the button. */
	align?: "start" | "center" | "end";
	/** On which side of the button the panel opens; where there is no room, on the other one. */
	side?: "top" | "bottom";
	/** The menu has opened or is closing: to light the record it belongs to. */
	onOpenChange?: (open: boolean) => void;
}

/**
 * A menu of actions at a button: `⋯` of a record, a button with an arrow.
 *
 * On a desktop it is a panel at the button, on a phone a sheet with the same rows. The menu holds its
 * own state: the caller gives what is in it, and hears what was chosen.
 *
 * It has no root element, only the button it is given, so it takes no `ref` and no attributes.
 *
 * @example
 * <Menu
 *   label="Order 1042"
 *   trigger={<IconButton icon={Ellipsis} label="Actions" />}
 *   items={[
 *     { label: "Edit", icon: Pencil, onSelect: edit },
 *     { items: [{ label: "Delete", icon: Trash2, danger: true, onSelect: remove }] },
 *   ]}
 * />
 */
export function Menu({
	label,
	items,
	trigger,
	align = "end",
	side = "bottom",
	onOpenChange,
}: MenuProps): React.ReactElement {
	const isPhone = usePhoneLayout();
	const sheet = useOverlayState();
	const [open, setOpen] = useState(false);
	const [focus, setFocus] = useState<MenuFocus>("menu");
	// In state, not in a ref: the container of the portal is needed at the first render of the panel.
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);

	function change(next: boolean): void {
		setOpen(next);
		onOpenChange?.(next);
	}

	if (isPhone) {
		return (
			<>
				<Slot
					aria-haspopup="menu"
					aria-expanded={sheet.isActive}
					onClick={() => {
						sheet.open();
						onOpenChange?.(true);
					}}
				>
					{trigger}
				</Slot>
				{sheet.canRender && (
					<MenuSheet
						label={label}
						items={items}
						open={sheet.isActive}
						onClose={() => {
							sheet.close();
							onOpenChange?.(false);
						}}
						onExited={sheet.onExited}
					/>
				)}
			</>
		);
	}

	return (
		<RadixPopover.Root open={open} onOpenChange={change}>
			<RadixPopover.Trigger
				ref={setAnchor}
				asChild
				aria-haspopup="menu"
				// A press of `Enter` or `Space` comes as a click without a count.
				onClick={(event) => setFocus(event.detail === 0 ? "first" : "menu")}
				onKeyDown={(event) => {
					if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
					event.preventDefault();
					event.stopPropagation();
					setFocus(event.key === "ArrowDown" ? "first" : "last");
					change(true);
				}}
			>
				{trigger}
			</RadixPopover.Trigger>
			<MenuPanel
				label={label}
				items={items}
				anchor={anchor}
				focus={focus}
				onClose={() => change(false)}
				returnFocus={() => anchor?.focus({ preventScroll: true })}
				align={align}
				side={side}
				sideOffset={6}
			/>
		</RadixPopover.Root>
	);
}
