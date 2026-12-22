import { useTranslation } from "@verstat/i18n";
import type { NavWorkspaceItem } from "@verstat/ui";
import type { DemoLocation } from "./hooks/use-demo-location";
import { ScreenSkeleton } from "./ScreenSkeleton";

export interface DemoScreenProps {
	workspaces: NavWorkspaceItem[];
	location: DemoLocation;
}

/**
 * The screen of the nested shell: what an application would give it as `children`. It names the
 * place the navigation led to, and is tall enough for the working area to scroll.
 */
export function DemoScreen({ workspaces, location }: DemoScreenProps): React.ReactElement {
	const { t } = useTranslation("kitOverlays");

	const workspace = workspaces.find((item) => item.id === location.workspaceId);
	const module = workspace?.modules.find((item) => item.id === location.moduleId);
	const tab = module?.tabs?.find((item) => item.id === location.tabId);

	return (
		<div className="space-y-4">
			<div>
				<p className="font-semibold text-on-surface-variant text-xs uppercase tracking-wider">
					{workspace?.label}
				</p>
				<p className="font-semibold text-lg text-on-surface">
					{[module?.label, tab?.label].filter(Boolean).join(" · ")}
				</p>
			</div>
			<p className="text-on-surface-variant text-sm">{t("shell.screen.hint")}</p>
			<ScreenSkeleton rows={12} />
		</div>
	);
}
