import { useTranslation } from "@verstat/i18n";
import { Building2, ChevronsUpDown } from "@verstat/ui/icons";

/**
 * A placeholder of the slot `tenantSwitcher`: it looks like a switcher of tenants and switches
 * nothing. The real switcher comes from the application; the shell only gives it its place.
 */
export function DemoTenantSwitcher(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");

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
