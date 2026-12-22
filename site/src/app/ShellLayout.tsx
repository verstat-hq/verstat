import { AppShell, useLayoutMode } from "@verstat/ui";
import { Outlet, useNavigate, useParams } from "react-router";
import { useNav } from "./nav";
import { SITE_VERSION } from "./site";
import { SiteBanner } from "./versions/SiteBanner";
import { VersionSwitcher } from "./versions/VersionSwitcher";

/**
 * The frame of the site: the same `AppShell` the products stand on, so the site is its live example
 * too. It has no tenant and no user. The switcher of versions stands at the top: on a wide screen in
 * the slot under the logo, on a phone in the header; on a phone the slot of the side panel stays
 * empty, or the system menu would show the switcher a second time.
 */
export function ShellLayout(): React.ReactElement {
	const { workspaceId, moduleId, tabId } = useParams();
	const navigate = useNavigate();
	const workspaces = useNav();
	const layoutMode = useLayoutMode();

	// The address is the one source of where we are: an unknown one never gets here, `PageRoute`
	// sends it to the first page.
	const activeWorkspace = workspaces.find((workspace) => workspace.id === workspaceId);
	const activeModule = activeWorkspace?.modules.find((module) => module.id === moduleId);

	function open(targetWorkspaceId: string, targetModuleId?: string, targetTabId?: string): void {
		const workspace = workspaces.find((item) => item.id === targetWorkspaceId);
		const module =
			workspace?.modules.find((item) => item.id === targetModuleId) ?? workspace?.modules[0];
		if (!workspace || !module) return;
		const tab = module.tabs ? (targetTabId ?? module.tabs[0]?.id) : undefined;

		navigate(tab ? `/${workspace.id}/${module.id}/${tab}` : `/${workspace.id}/${module.id}`);
	}

	return (
		<AppShell
			workspaces={workspaces}
			activeWorkspaceId={activeWorkspace?.id ?? ""}
			activeModuleId={activeModule?.id ?? ""}
			activeTabId={tabId}
			mobileTabVariant="underline"
			onSelectWorkspace={(id) => open(id)}
			onSelectModule={(targetWorkspaceId, targetModuleId, targetTabId) =>
				open(targetWorkspaceId, targetModuleId, targetTabId)
			}
			tenantSwitcher={layoutMode === "desktop" ? <VersionSwitcher /> : undefined}
			mobileHeaderAccessory={<VersionSwitcher compact />}
			appVersion={SITE_VERSION}
		>
			<SiteBanner />
			<Outlet />
		</AppShell>
	);
}
