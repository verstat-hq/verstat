import { useTranslation } from "@verstat/i18n";
import { MoreHorizontal } from "lucide-react";
import { cn } from "../../../utils/cn.js";
import { Button } from "../../actions/Button/index.js";
import { IconButton } from "../../actions/IconButton/index.js";
import { Menu, type MenuItem } from "../../menu/Menu/index.js";
import type { PreviewAction } from "../PreviewShell/preview-types.js";
import { useRowFit } from "./use-row-fit.js";

/** The most ordinary actions the row takes, however wide it is; the rest go into the menu. */
const INLINE_LIMIT = 3;

export interface PreviewActionBarProps {
	/** Whose actions these are: the name of the `…` menu, and the title of its sheet on a phone. */
	title?: string;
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
 * The menu also solves the overflow: what doesn't fit into one line of the row goes there
 * too, the last action first, and one always stays. How many fit is found here; the author
 * of a preview doesn't know about it and shouldn't have to, but gives the actions in the
 * order of their use.
 */
export function PreviewActionBar({
	title,
	actions,
	onSelect,
}: PreviewActionBarProps): React.ReactElement {
	const { t } = useTranslation("ui");

	const safe = actions.filter((action) => action.kind !== "destructive");
	const destructive = actions.filter((action) => action.kind === "destructive");

	const candidates = safe.slice(0, INLINE_LIMIT);
	const { rowRef, count } = useRowFit(
		candidates.length,
		candidates.map(({ label, icon }) => `${label} ${Boolean(icon)}`).join("\n"),
	);
	const inline = candidates.slice(0, count);
	const hasMenu = safe.length > inline.length || destructive.length > 0;

	const menuItem = (action: PreviewAction): MenuItem => ({
		label: action.label,
		icon: action.icon,
		danger: action.kind === "destructive",
		disabled: action.disabled || action.loading,
		onSelect: () => onSelect(action),
	});

	return (
		// A text button begins with its padding: moved by it, its icon stands on the line of the title.
		<div
			ref={rowRef}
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
						onClick={() => onSelect(action)}
						disabled={Boolean(action.disabled)}
						tooltip={typeof action.disabled === "string" ? action.disabled : undefined}
						loading={action.loading}
						icon={Icon && <Icon className="size-4" aria-hidden="true" />}
					>
						{action.label}
					</Button>
				);
			})}

			{hasMenu && (
				<Menu
					label={title ?? t("preview.more")}
					// From the right edge: the button is pressed to the right, and a menu that opens "from the
					// start" would go beyond the border of the panel.
					align="end"
					/*
					 * To the right edge: the menu isn't a continuation of the row of actions but the way into
					 * what was taken out of it, and it has no reason to stand right next to "Edit". It also
					 * matches the right edge of the values in a list.
					 */
					trigger={
						<IconButton label={t("preview.more")} icon={MoreHorizontal} className="ml-auto" />
					}
					items={[
						{ items: safe.slice(inline.length).map(menuItem) },
						{ items: destructive.map(menuItem) },
					]}
				/>
			)}
		</div>
	);
}
