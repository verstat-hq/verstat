import { AppShell } from "@verstat/ui";
import { Outlet, useNavigate, useParams } from "react-router";
import { InterfaceSwitches } from "./InterfaceSwitches";
import { useNav } from "./nav";
import { SiteBanner } from "./versions/SiteBanner";
import { VersionSwitcher } from "./versions/VersionSwitcher";

/**
 * The frame of the site: the same `AppShell` the products stand on, so the site is its live example
 * too. It has no tenant and no user. What the site has besides its navigation goes into the slots
 * of the shell: the switcher of versions at the top, under the logo of the side panel on a wide
 * screen and at the right of the header on a phone, in its narrow form; the switches of the theme
 * and the language at the bottom of the side panel, and in the system menu of a phone. The menu
 * doesn't hold the switcher of versions: the header already shows it.
 */
export function ShellLayout(): React.ReactElement {
	const { workspaceId, moduleId, tabId } = useParams();
	const navigate = useNavigate();
	const workspaces = useNav();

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
			// The rail of icons has no room for the name of a version.
			sidebarTop={({ collapsed }) => (collapsed ? null : <VersionSwitcher />)}
			sidebarBottom={({ collapsed }) => <InterfaceSwitches column={collapsed} />}
			systemMenuContent={<InterfaceSwitches />}
			mobileHeaderTrailing={<VersionSwitcher compact />}
		>
			<SiteBanner />
			<Outlet />
		</AppShell>
	);
}
