import { useTranslation } from "@verstat/i18n";
import { MoreHorizontal } from "lucide-react";
import { Menu } from "../../menu/Menu/index.js";
import { IconButton } from "../IconButton/index.js";
import type { ToolbarAction } from "./types.js";

interface ToolbarOverflowMenuProps {
	actions: ToolbarAction[];
	/** The place in the keyboard order: the panel leads the ⋯ button, like the others. */
	triggerProps: {
		tabIndex: number;
		onFocus: () => void;
		ref: (node: HTMLElement | null) => void;
	};
}

/**
 * The ⋯ button and the menu of hidden actions.
 *
 * An inner part of `FloatingToolbar`, not exported.
 *
 * The menu opens upward: the toolbar stands at the bottom edge, and there is no room
 * below it.
 */
export function ToolbarOverflowMenu({
	actions,
	triggerProps,
}: ToolbarOverflowMenuProps): React.ReactElement {
	const { t } = useTranslation("ui");

	return (
		<Menu
			label={t("toolbar.more")}
			side="top"
			trigger={<IconButton label={t("toolbar.more")} icon={MoreHorizontal} {...triggerProps} />}
			items={actions.map(({ label, icon, disabled, onClick }) => ({
				label,
				icon,
				disabled,
				onSelect: onClick,
			}))}
		/>
	);
}
