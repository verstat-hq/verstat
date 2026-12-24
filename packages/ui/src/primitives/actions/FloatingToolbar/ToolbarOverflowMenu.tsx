import * as Popover from "@radix-ui/react-popover";
import { useTranslation } from "@verstat/i18n";
import { MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { pressable } from "../../../press/index.js";
import { cn } from "../../../utils/cn.js";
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
					className={cn(
						"z-[60] min-w-48 py-1 rounded-container",
						"bg-surface-container-high shadow-elevation-3 outline-none",
					)}
				>
					{actions.map((action) => {
						const Icon = action.icon;
						return (
							<button
								key={action.label}
								type="button"
								{...pressable("item")}
								disabled={action.disabled}
								onClick={() => {
									setOpen(false);
									action.onClick();
								}}
								className={cn(
									"w-full flex items-center gap-2 px-4 h-10 text-left",
									"text-sm font-medium text-on-surface transition-colors cursor-pointer",
									"hover:bg-on-surface/8 focus-visible:bg-on-surface/8 focus-visible:outline-none",
									"disabled:opacity-[0.38] disabled:pointer-events-none",
								)}
							>
								{Icon && <Icon className="size-4" aria-hidden="true" />}
								{action.label}
							</button>
						);
					})}
				</Popover.Content>
			</Popover.Portal>
		</Popover.Root>
	);
}
