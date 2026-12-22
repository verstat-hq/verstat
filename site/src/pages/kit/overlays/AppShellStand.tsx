import { useTranslation } from "@verstat/i18n";
import { AppShell } from "@verstat/ui";
import { useMemo } from "react";
import { InlineText } from "../../../article/InlineText";
import { ProseList } from "../../../article/ProseList";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { CallbackLog } from "./shell/CallbackLog";
import { DemoAccessory } from "./shell/DemoAccessory";
import { DemoScreen } from "./shell/DemoScreen";
import { DemoTenantSwitcher } from "./shell/DemoTenantSwitcher";
import { DemoUserTile } from "./shell/DemoUserTile";
import { useCallbackLog } from "./shell/hooks/use-callback-log";
import { useDemoLocation } from "./shell/hooks/use-demo-location";
import { useDemoNav } from "./shell/hooks/use-demo-nav";
import { ShellFrame } from "./shell/ShellFrame";

export default function AppShellStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const workspaces = useDemoNav();
	const { location, selectWorkspace, selectModule } = useDemoLocation(workspaces);
	const { entries, record } = useCallbackLog();

	// The names of the props as they are; the note on the slots from the dictionary: a switch puts a
	// placeholder into its slot, not a real component of an application.
	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{ name: "appVersion", type: "input", label: "appVersion", defaultValue: "1.4.0" },
			{
				name: "mobileTabVariant",
				type: "select",
				label: "mobileTabVariant",
				options: ["segmented", "underline"],
				defaultValue: "segmented",
			},
			{
				name: "tenantSwitcher",
				type: "switch",
				label: t("shell.controls.tenantSwitcher"),
				defaultValue: true,
			},
			{
				name: "userTile",
				type: "switch",
				label: t("appShell.controls.userTile"),
				defaultValue: true,
			},
			{
				name: "mobileHeaderAccessory",
				type: "switch",
				label: t("appShell.controls.mobileHeaderAccessory"),
				defaultValue: false,
			},
			{ name: "onOpenSearch", type: "switch", label: "onOpenSearch", defaultValue: false },
			{ name: "onSearch", type: "switch", label: "onSearch", defaultValue: false },
			{ name: "hideNavigation", type: "switch", label: "hideNavigation", defaultValue: false },
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader
				title="AppShell"
				lead={<InlineText text={t("appShell.lead")} />}
				component="app-shell"
			/>

			<ComponentShowcase
				title="AppShell"
				description={t("appShell.description")}
				controls={controls}
				renderPreview={(props) => (
					<ShellFrame>
						<AppShell
							// The height of the frame instead of the height of the browser's window.
							className="h-full"
							workspaces={workspaces}
							activeWorkspaceId={location.workspaceId}
							activeModuleId={location.moduleId}
							activeTabId={location.tabId}
							mobileTabVariant={props.mobileTabVariant as "segmented" | "underline"}
							onSelectWorkspace={(workspaceId) => {
								record("onSelectWorkspace", workspaceId);
								selectWorkspace(workspaceId);
							}}
							onSelectModule={(workspaceId, moduleId, tabId) => {
								record("onSelectModule", workspaceId, moduleId, tabId);
								selectModule(workspaceId, moduleId, tabId);
							}}
							tenantSwitcher={props.tenantSwitcher ? <DemoTenantSwitcher /> : undefined}
							mobileHeaderAccessory={props.mobileHeaderAccessory ? <DemoAccessory /> : undefined}
							hideNavigation={Boolean(props.hideNavigation)}
							userTile={props.userTile ? <DemoUserTile /> : undefined}
							renderUserTile={
								props.userTile ? (collapsed) => <DemoUserTile collapsed={collapsed} /> : undefined
							}
							onOpenSearch={props.onOpenSearch ? () => record("onOpenSearch") : undefined}
							onSearch={props.onSearch ? (query) => record("onSearch", query) : undefined}
							appVersion={String(props.appVersion ?? "")}
						>
							<DemoScreen workspaces={workspaces} location={location} />
						</AppShell>
					</ShellFrame>
				)}
				renderValue={() => ({
					activeWorkspaceId: location.workspaceId,
					activeModuleId: location.moduleId,
					activeTabId: location.tabId,
				})}
			/>

			<CallbackLog entries={entries} />

			<ShowcasePanel title={t("appShell.notes.title")}>
				<ProseList
					items={[
						t("appShell.notes.layout"),
						t("appShell.notes.scroll"),
						t("appShell.notes.location"),
						t("appShell.notes.search"),
						t("appShell.notes.slots"),
						t("appShell.notes.accessory"),
						t("appShell.notes.hideNavigation"),
						t("appShell.notes.ownScroll"),
						t("appShell.notes.nested"),
					]}
				/>
			</ShowcasePanel>
		</div>
	);
}
