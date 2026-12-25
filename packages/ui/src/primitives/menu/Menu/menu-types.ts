import type { LucideIcon } from "lucide-react";

/** What a person can do from a menu. */
export interface MenuItem {
	/** The name: a verb, for an action. Two lines at most, then it is cut. */
	label: string;
	/** An icon of `@verstat/ui/icons`, or a ready node, such as a flag. */
	icon?: LucideIcon | React.ReactNode;
	/** The second line: a phone, an address, what will happen. One line, cut by its end. */
	caption?: string;
	/** A short text at the right edge: the keys that do the same, a number. */
	trailing?: string;
	/** In a group with a `choice`, whether the item is chosen. */
	checked?: boolean;
	/** What it does destroys. It is red, and stands last, in a group of its own. */
	danger?: boolean;
	/**
	 * It can't be done now, and a string says why, in place of the second line. The item keeps its place
	 * and can be reached, so that the reason is read from the keyboard too.
	 */
	disabled?: boolean | string;
	/** The language of `label`, where it isn't that of the interface. */
	lang?: string;
	/** Called when the item is chosen; on a phone, once the sheet has left. */
	onSelect: () => void;
}

/** Items that belong together, set off from the others by a line. */
export interface MenuGroup {
	/** The title above them. */
	label?: string;
	/**
	 * The items are a choice: of `one`, as the status of a record, or of `many`, as the columns shown. By
	 * a press on one of `many`, the menu stays open.
	 */
	choice?: "one" | "many";
	items: readonly MenuItem[];
}

/** The items of a menu, in the order to show them. Items that stand side by side without a group make one. */
export type MenuItems = readonly (MenuItem | MenuGroup)[];

/** A menu as data: whose it is, and what is in it. */
export interface MenuContent {
	/** Whose menu it is: the name for a screen reader, and the title of the sheet on a phone. */
	label: string;
	items: MenuItems;
}

/** Where the focus goes when a menu opens: to the menu itself by a press, to a row from the keyboard. */
export type MenuFocus = "menu" | "first" | "last";

const isGroup = (entry: MenuItem | MenuGroup): entry is MenuGroup => "items" in entry;

/** The items by groups: those that stand side by side without a group go into one of their own. */
export function toGroups(entries: MenuItems): MenuGroup[] {
	const groups: MenuGroup[] = [];
	let loose: MenuItem[] | undefined;
	for (const entry of entries) {
		if (isGroup(entry)) {
			loose = undefined;
			if (entry.items.length > 0) groups.push(entry);
		} else if (loose) {
			loose.push(entry);
		} else {
			loose = [entry];
			groups.push({ items: loose });
		}
	}
	return groups;
}
