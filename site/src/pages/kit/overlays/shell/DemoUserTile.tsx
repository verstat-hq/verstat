import { useTranslation } from "@verstat/i18n";
import { UserRound } from "@verstat/ui/icons";

export interface DemoUserTileProps {
	/** The sidebar is collapsed into a rail: only the avatar is left of the tile. */
	collapsed?: boolean;
}

/**
 * A placeholder of the tile of the profile, for the slots of the shell: the bottom of the side panel
 * and the content of the system menu. The real tile comes from the application; `collapsed` gets
 * here only through a slot that is a function, since a node knows nothing of the rail.
 */
export function DemoUserTile({ collapsed = false }: DemoUserTileProps): React.ReactElement {
	const { t } = useTranslation("kitOverlays");

	const avatar = (
		<span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-secondary-container text-on-secondary-container">
			<UserRound className="size-4" aria-hidden="true" />
		</span>
	);

	if (collapsed) {
		return (
			<div className="flex justify-center" title={t("shell.slots.userName")}>
				{avatar}
			</div>
		);
	}

	return (
		<div className="flex w-full items-center gap-2 rounded-control border border-outline-variant bg-surface px-2 py-1.5">
			{avatar}
			<span className="min-w-0 flex-1">
				<span className="block truncate font-semibold text-on-surface text-xs">
					{t("shell.slots.userName")}
				</span>
				<span className="block truncate text-[11px] text-on-surface-variant">
					{t("shell.slots.userRole")}
				</span>
			</span>
		</div>
	);
}
