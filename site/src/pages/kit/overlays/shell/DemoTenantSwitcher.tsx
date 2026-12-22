import { useTranslation } from "@verstat/i18n";
import { Building2, ChevronsUpDown } from "@verstat/ui/icons";

export interface DemoTenantSwitcherProps {
	/** The side panel is collapsed into a rail: only the icon is left of the switcher. */
	collapsed?: boolean;
}

/**
 * A placeholder of a switcher of tenants, as a package of tenants would give one, for the slots of
 * the shell: the top of the side panel and the content of the system menu. It looks like a switcher
 * and switches nothing: the shell only gives it its place. `collapsed` gets here only through a
 * slot that is a function, since a node knows nothing of the rail.
 */
export function DemoTenantSwitcher({
	collapsed = false,
}: DemoTenantSwitcherProps): React.ReactElement {
	const { t } = useTranslation("kitOverlays");

	if (collapsed) {
		return (
			<div
				className="flex justify-center rounded-control border border-outline-variant bg-surface py-2"
				title={t("shell.slots.tenantName")}
			>
				<Building2 className="size-4 text-primary" aria-hidden="true" />
			</div>
		);
	}

	return (
		<div className="flex w-full items-center gap-2 rounded-control border border-outline-variant bg-surface px-3 py-2">
			<Building2 className="size-4 shrink-0 text-primary" aria-hidden="true" />
			<span className="min-w-0 flex-1 truncate font-semibold text-on-surface text-xs">
				{t("shell.slots.tenantName")}
			</span>
			<ChevronsUpDown className="size-4 shrink-0 text-on-surface-variant" aria-hidden="true" />
		</div>
	);
}
