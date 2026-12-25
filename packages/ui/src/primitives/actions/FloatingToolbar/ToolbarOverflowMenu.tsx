import * as Popover from "@radix-ui/react-popover";
import { useTranslation } from "@verstat/i18n";
import { MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { cn } from "../../../utils/cn.js";
import { MenuRow } from "../../menu/MenuRow.js";
import { MENU_PANEL, MENU_ROWS } from "../../menu/menu-variants.js";
import { IconButton } from "../IconButton/index.js";
import type { ToolbarAction } from "./types.js";

interface ToolbarOverflowMenuProps {
	actions: ToolbarAction[];
	/** The container of the portal: inside a modal or a sheet, its content; otherwise `body`. */
	portalContainer: HTMLElement | undefined;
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
 * An inner part of `FloatingToolbar`, not exported. Built like the menu of
 * `PreviewActionBar`: a Radix popover, an item is an icon and a label.
 *
 * The menu opens upward: the toolbar stands at the bottom edge, and there is no room
 * below it.
 */
export function ToolbarOverflowMenu({
	actions,
	portalContainer,
	triggerProps,
}: ToolbarOverflowMenuProps): React.ReactElement {
	const { t } = useTranslation("ui");
	const [open, setOpen] = useState(false);

	return (
		<Popover.Root open={open} onOpenChange={setOpen}>
			<Popover.Trigger asChild>
				<IconButton label={t("toolbar.more")} icon={MoreHorizontal} {...triggerProps} />
			</Popover.Trigger>
			<Popover.Portal container={portalContainer}>
				<Popover.Content
					side="top"
					align="end"
					sideOffset={8}
					collisionPadding={8}
					className={cn("z-[60] min-w-48", MENU_PANEL, MENU_ROWS)}
				>
					{actions.map((action) => {
						const Icon = action.icon;
						return (
							<MenuRow
								key={action.label}
								icon={Icon && <Icon aria-hidden="true" />}
								disabled={action.disabled}
								onClick={() => {
									setOpen(false);
									action.onClick();
								}}
							>
								{action.label}
							</MenuRow>
						);
					})}
				</Popover.Content>
			</Popover.Portal>
		</Popover.Root>
	);
}
