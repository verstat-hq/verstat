import { useRef } from "react";
import { BottomSheet } from "../../feedback/BottomSheet/index.js";
import { MenuList } from "./MenuList.js";
import type { MenuContent, MenuItem } from "./menu-types.js";

interface MenuSheetProps extends MenuContent {
	open: boolean;
	onClose: () => void;
	onExited?: () => void;
}

/**
 * A menu of a phone: a sheet with the same rows, titled by whose menu it is. Inner.
 *
 * The chosen item acts once the sheet has left: an item often opens a sheet of its own, and two of
 * them, one coming and one going, fight for the scroll of the page and for the focus.
 */
export function MenuSheet({
	label,
	items,
	open,
	onClose,
	onExited,
}: MenuSheetProps): React.ReactElement {
	const chosen = useRef<MenuItem | null>(null);

	return (
		<BottomSheet
			open={open}
			onClose={onClose}
			onExited={() => {
				const item = chosen.current;
				chosen.current = null;
				onExited?.();
				item?.onSelect();
			}}
			title={label}
		>
			{/* The words of the rows stand on the line of the title. */}
			<div className="-mx-2.5">
				<MenuList
					titled
					label={label}
					items={items}
					focus="menu"
					onClose={onClose}
					onChoose={(item) => {
						chosen.current ??= item;
						onClose();
					}}
				/>
			</div>
		</BottomSheet>
	);
}
