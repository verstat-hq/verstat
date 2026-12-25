import { MoreHorizontal } from "lucide-react";
import type { Hand } from "../../../environment/types.js";
import { pressable } from "../../../press/index.js";
import { IconButton } from "../../actions/IconButton/index.js";
import type { TableColumn } from "./types.js";

/** The key of the column of the row's menu: it doesn't clash with the keys of the consumer's columns. */
export const MENU_COLUMN_KEY = "\u0000menu";

/** The mark of the button that opens the menu of its row; the table hears of a press on it by itself. */
export const MENU_BUTTON = "data-vt-menu";

/** The column of `⋯`: the last, stuck to the right, wide enough for the button and the room around it. */
export function menuColumnOf<TRow>(header: string, hand: Hand): TableColumn<TRow> {
	return {
		key: MENU_COLUMN_KEY,
		header,
		width: hand === "mouse" ? 44 : 56,
		align: "center",
		pinned: "end",
		render: () => null,
	};
}

/** `⋯` of a row. It is reached by `Tab` from the current row, so that a table has no stop at each. */
export function RowMenuButton({
	label,
	focusable,
}: {
	label: string;
	focusable: boolean;
}): React.ReactElement {
	return (
		<IconButton
			{...{ [MENU_BUTTON]: "" }}
			// Its outline goes inside: a cell cuts what is around it.
			{...pressable("item")}
			size="sm"
			icon={MoreHorizontal}
			label={label}
			aria-haspopup="menu"
			tabIndex={focusable ? 0 : -1}
		/>
	);
}
