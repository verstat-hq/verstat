import * as Popover from "@radix-ui/react-popover";
import { useTranslation } from "@verstat/i18n";
import { MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { cn } from "../../../utils/cn.js";
import { Button } from "../../actions/Button/index.js";
import { IconButton } from "../../actions/IconButton/index.js";
import { MenuRow } from "../../menu/MenuRow.js";
import { MENU_PANEL, MENU_ROWS } from "../../menu/menu-variants.js";
import type { PreviewAction } from "../PreviewShell/preview-types.js";

/** How many ordinary actions fit into the row; the rest go into the menu. */
const INLINE_LIMIT = 3;

export interface PreviewActionBarProps {
	actions: PreviewAction[];
	/** The shell intercepts the choice: a destructive action asks for a confirmation first. */
	onSelect: (action: PreviewAction) => void;
}

/**
 * The action bar of a preview — **in the header, not in the footer**.
 *
 * The bottom of the screen is the zone of the thumb, and the controls of a record must not
 * be kept there: a miss on "Delete" costs more than any convenience. Only going to the
 * passport stays at the bottom — navigation, not an operation.
 *
 * **A destructive action is always in the `…` menu**, even when the row has room. It isn't
 * an action that needs quick access, and standing next to "Edit" invites a miss.
 *
 * The menu also solves the overflow: what didn't fit into the row goes there too. The
 * threshold lives here; the author of a preview doesn't know about it and shouldn't have to.
 */
export function PreviewActionBar({ actions, onSelect }: PreviewActionBarProps): React.ReactElement {
	const { t } = useTranslation("ui");
	const [menuOpen, setMenuOpen] = useState(false);

	const safe = actions.filter((action) => action.kind !== "destructive");
	const destructive = actions.filter((action) => action.kind === "destructive");

	const inline = safe.slice(0, INLINE_LIMIT);
	const hidden = [...safe.slice(INLINE_LIMIT), ...destructive];

	function choose(action: PreviewAction): void {
		setMenuOpen(false);
		onSelect(action);
	}

	return (
		// A text button begins with its padding: moved by it, its icon stands on the line of the title.
		<div
			className={cn(
				"flex flex-wrap items-center gap-2 pt-3",
				inline[0] && inline[0].kind !== "primary" && "-ml-3.5",
			)}
		>
			{inline.map((action) => {
				const Icon = action.icon;
				return (
					<Button
						key={action.id}
						variant={action.kind === "primary" ? "filled" : "text"}
						onClick={() => choose(action)}
						disabled={action.disabled}
						loading={action.loading}
						icon={Icon && <Icon className="size-4" aria-hidden="true" />}
					>
						{action.label}
					</Button>
				);
			})}

			{hidden.length > 0 && (
				<Popover.Root open={menuOpen} onOpenChange={setMenuOpen}>
					<Popover.Trigger asChild>
						{/*
						 * To the right edge: the menu isn't a continuation of the row of actions but the
						 * way into what was taken out of it, and it has no reason to stand right next to
						 * "Edit". It also matches the right edge of the values in a list.
						 */}
						<IconButton label={t("preview.more")} icon={MoreHorizontal} className="ml-auto" />
					</Popover.Trigger>
					<Popover.Portal>
						<Popover.Content
							// From the right edge: the trigger is pressed to the right, and opening "from
							// the start" would take the menu beyond the border of the panel.
							align="end"
							sideOffset={4}
							collisionPadding={8}
							className={cn("z-[60] min-w-48", MENU_PANEL, MENU_ROWS)}
						>
							{hidden.map((action) => {
								const Icon = action.icon;
								return (
									<MenuRow
										key={action.id}
										icon={Icon && <Icon aria-hidden="true" />}
										danger={action.kind === "destructive"}
										onClick={() => choose(action)}
										disabled={action.disabled || action.loading}
									>
										{action.label}
									</MenuRow>
								);
							})}
						</Popover.Content>
					</Popover.Portal>
				</Popover.Root>
			)}
		</div>
	);
}
