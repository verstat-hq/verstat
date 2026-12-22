import { useTranslation } from "@verstat/i18n";
import { DesktopSidebar, type NavWorkspaceItem, type SidebarSlot } from "@verstat/ui";
import { useMemo, useState } from "react";
import { InterfaceSwitches } from "../../../app/InterfaceSwitches";
import { InlineText } from "../../../article/InlineText";
import { ProseList } from "../../../article/ProseList";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { CallbackLog } from "./shell/CallbackLog";
import { DemoStack } from "./shell/DemoStack";
import { DemoTenantSwitcher } from "./shell/DemoTenantSwitcher";
import { DemoUserTile } from "./shell/DemoUserTile";
import { DemoVersion } from "./shell/DemoVersion";
import { useCallbackLog } from "./shell/hooks/use-callback-log";
import {
	type DemoLocation,
	resolveLocation,
	useDemoLocation,
} from "./shell/hooks/use-demo-location";
import { useDemoNav } from "./shell/hooks/use-demo-nav";
import { ScreenSkeleton } from "./shell/ScreenSkeleton";
import { ShellFrame } from "./shell/ShellFrame";

/** What the sidebar gets with the current settings of the showcase. */
interface DemoView {
	workspaces: NavWorkspaceItem[];
	location: DemoLocation;
}

/**
 * The bottom slot as the page puts it together: the tile, the switches of the theme and the
 * language, and the version. As a function of the state, every part takes its form in the rail; as
 * a node, the slot is drawn as it is, the rail knowing nothing of it.
 */
function bottomSlot(props: Record<string, unknown>): SidebarSlot | undefined {
	const version = String(props.version ?? "");
	const switches = Boolean(props.switches);

	function parts(collapsed: boolean, tile: React.ReactNode): React.ReactElement {
		return (
			<DemoStack centered={collapsed}>
				{tile}
				{switches && <InterfaceSwitches column={collapsed} />}
				{version !== "" && !collapsed && <DemoVersion version={version} />}
			</DemoStack>
		);
	}

	if (props.tileFunction) {
		return ({ collapsed }) => parts(collapsed, <DemoUserTile collapsed={collapsed} />);
	}
	if (props.tileNode) return parts(false, <DemoUserTile />);
	if (switches || version !== "") return ({ collapsed }) => parts(collapsed, null);
	return undefined;
}

export default function DesktopSidebarStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const allWorkspaces = useDemoNav();
	const { location: wanted, selectModule } = useDemoLocation(allWorkspaces);
	const { entries, record } = useCallbackLog();

	// How many workspaces the sidebar gets is a setting of the showcase. The place is resolved among
	// those given: the one chosen before may be in a workspace taken away.
	function view(props: Record<string, unknown>): DemoView {
		const workspaces = allWorkspaces.slice(0, Number(props.workspaces));
		return { workspaces, location: resolveLocation(workspaces, wanted) };
	}

	// The page holds the collapsed state: `collapsed` and `onCollapseChange`. Without `collapsed` the
	// sidebar would keep it itself, under the same key of localStorage as the sidebar of the site.
	const [collapsed, setCollapsed] = useState(false);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "version",
				type: "input",
				label: t("desktopSidebar.controls.version"),
				defaultValue: "1.4.0",
			},
			{
				name: "workspaces",
				type: "select",
				label: t("shell.controls.workspaceCount"),
				options: ["3", "1"],
				defaultValue: "3",
			},
			{ name: "top", type: "switch", label: t("desktopSidebar.controls.top"), defaultValue: true },
			{
				name: "tileNode",
				type: "switch",
				label: t("desktopSidebar.controls.tileNode"),
				defaultValue: false,
			},
			{
				name: "tileFunction",
				type: "switch",
				label: t("desktopSidebar.controls.tileFunction"),
				defaultValue: true,
			},
			{
				name: "switches",
				type: "switch",
				label: t("desktopSidebar.controls.switches"),
				defaultValue: true,
			},
			{ name: "hideNavigation", type: "switch", label: "hideNavigation", defaultValue: false },
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader
				title="DesktopSidebar"
				lead={<InlineText text={t("desktopSidebar.lead")} />}
				component="desktop-sidebar"
			/>

			<ComponentShowcase
				title="DesktopSidebar"
				description={t("desktopSidebar.description")}
				controls={controls}
				renderPreview={(props) => {
					const { workspaces, location } = view(props);

					return (
						<ShellFrame fixedLayout="desktop">
							<div className="flex h-full">
								<DesktopSidebar
									workspaces={workspaces}
									activeWorkspaceId={location.workspaceId}
									activeModuleId={location.moduleId}
									activeTabId={location.tabId}
									onSelectWorkspace={(workspaceId) => record("onSelectWorkspace", workspaceId)}
									onSelectModule={(workspaceId, moduleId, tabId) => {
										record("onSelectModule", workspaceId, moduleId, tabId);
										selectModule(workspaceId, moduleId, tabId);
									}}
									hideNavigation={Boolean(props.hideNavigation)}
									collapsed={collapsed}
									onCollapseChange={(next) => {
										record("onCollapseChange", next);
										setCollapsed(next);
									}}
									top={
										props.top
											? ({ collapsed: isCollapsed }) => (
													<DemoTenantSwitcher collapsed={isCollapsed} />
												)
											: undefined
									}
									bottom={bottomSlot(props)}
								/>
								<ScreenSkeleton rows={6} className="min-w-0 flex-1 p-6" />
							</div>
						</ShellFrame>
					);
				}}
				renderValue={(props) => {
					const { location } = view(props);

					return {
						collapsed,
						activeWorkspaceId: location.workspaceId,
						activeModuleId: location.moduleId,
						activeTabId: location.tabId,
					};
				}}
			/>

			<CallbackLog entries={entries} />

			<ShowcasePanel title={t("desktopSidebar.notes.title")}>
				<ProseList
					items={[
						t("desktopSidebar.notes.rail"),
						t("desktopSidebar.notes.collapsed"),
						t("desktopSidebar.notes.accordion"),
						t("desktopSidebar.notes.select"),
						t("desktopSidebar.notes.selectWorkspace"),
						t("desktopSidebar.notes.slots"),
						t("desktopSidebar.notes.hideNavigation"),
					]}
				/>
			</ShowcasePanel>
		</div>
	);
}
