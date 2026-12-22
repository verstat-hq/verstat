import { useTranslation } from "@verstat/i18n";
import { AppShell } from "@verstat/ui";
import { useMemo } from "react";
import { InterfaceSwitches } from "../../../app/InterfaceSwitches";
import { InlineText } from "../../../article/InlineText";
import { ProseList } from "../../../article/ProseList";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { CallbackLog } from "./shell/CallbackLog";
import { DemoAccessory } from "./shell/DemoAccessory";
import { DemoScreen } from "./shell/DemoScreen";
import { DemoSearchButton } from "./shell/DemoSearchButton";
import { DemoSearchField } from "./shell/DemoSearchField";
import { DemoStack } from "./shell/DemoStack";
import { DemoTenantSwitcher } from "./shell/DemoTenantSwitcher";
import { DemoUserTile } from "./shell/DemoUserTile";
import { DemoVersion } from "./shell/DemoVersion";
import { useCallbackLog } from "./shell/hooks/use-callback-log";
import { useDemoLocation } from "./shell/hooks/use-demo-location";
import { useDemoNav } from "./shell/hooks/use-demo-nav";
import { ShellFrame } from "./shell/ShellFrame";

export default function AppShellStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const workspaces = useDemoNav();
	const { location, selectWorkspace, selectModule } = useDemoLocation(workspaces);
	const { entries, record } = useCallbackLog();

	// The names of the props as they are; what a slot gets, from the dictionary. A switch puts a
	// placeholder into its slots, not a real component of an application, except the switches of the
	// theme and the language, which are the kit's own.
	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "version",
				type: "input",
				label: t("appShell.controls.version"),
				defaultValue: "1.4.0",
			},
			{
				name: "mobileTabVariant",
				type: "select",
				label: "mobileTabVariant",
				options: ["segmented", "underline"],
				defaultValue: "segmented",
			},
			{
				name: "switcher",
				type: "switch",
				label: t("appShell.controls.switcher"),
				defaultValue: true,
			},
			{ name: "tile", type: "switch", label: t("appShell.controls.tile"), defaultValue: true },
			{
				name: "switches",
				type: "switch",
				label: t("appShell.controls.switches"),
				defaultValue: true,
			},
			{
				name: "accessory",
				type: "switch",
				label: t("appShell.controls.accessory"),
				defaultValue: false,
			},
			{
				name: "searchButton",
				type: "switch",
				label: t("appShell.controls.searchButton"),
				defaultValue: false,
			},
			{
				name: "searchLine",
				type: "switch",
				label: t("appShell.controls.searchLine"),
				defaultValue: false,
			},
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
				renderPreview={(props) => {
					const version = String(props.version ?? "");
					const tile = Boolean(props.tile);
					const switcher = Boolean(props.switcher);
					const switches = Boolean(props.switches);
					const searchLine = Boolean(props.searchLine);
					const accessory = Boolean(props.accessory);
					const searchButton = Boolean(props.searchButton);

					return (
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
								hideNavigation={Boolean(props.hideNavigation)}
								sidebarTop={
									switcher
										? ({ collapsed }) => <DemoTenantSwitcher collapsed={collapsed} />
										: undefined
								}
								sidebarBottom={
									tile || switches || version !== ""
										? ({ collapsed }) => (
												<DemoStack centered={collapsed}>
													{tile && <DemoUserTile collapsed={collapsed} />}
													{switches && <InterfaceSwitches column={collapsed} />}
													{version !== "" && !collapsed && <DemoVersion version={version} />}
												</DemoStack>
											)
										: undefined
								}
								systemMenuContent={
									tile || switches || searchLine || switcher || version !== "" ? (
										<DemoStack>
											{tile && <DemoUserTile />}
											{switches && <InterfaceSwitches />}
											{searchLine && <DemoSearchField />}
											{switcher && <DemoTenantSwitcher />}
											{version !== "" && <DemoVersion version={version} />}
										</DemoStack>
									) : undefined
								}
								mobileHeaderTrailing={
									accessory || searchButton ? (
										<>
											{accessory && <DemoAccessory />}
											{searchButton && <DemoSearchButton />}
										</>
									) : undefined
								}
							>
								<DemoScreen workspaces={workspaces} location={location} />
							</AppShell>
						</ShellFrame>
					);
				}}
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
						t("appShell.notes.slots"),
						t("appShell.notes.search"),
						t("appShell.notes.trailing"),
						t("appShell.notes.modules"),
						t("appShell.notes.hideNavigation"),
						t("appShell.notes.ownScroll"),
						t("appShell.notes.nested"),
					]}
				/>
			</ShowcasePanel>
		</div>
	);
}
