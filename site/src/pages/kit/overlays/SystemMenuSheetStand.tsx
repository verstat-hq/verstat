import { useTranslation } from "@verstat/i18n";
import { Button, type NavWorkspaceItem, SystemMenuSheet } from "@verstat/ui";
import { useMemo, useState } from "react";
import { InlineText } from "../../../article/InlineText";
import { ProseList } from "../../../article/ProseList";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { CallbackLog } from "./shell/CallbackLog";
import { DemoTenantSwitcher } from "./shell/DemoTenantSwitcher";
import { DemoUserTile } from "./shell/DemoUserTile";
import { useCallbackLog } from "./shell/hooks/use-callback-log";
import { useDemoNav } from "./shell/hooks/use-demo-nav";

/** What the sheet gets with the current settings of the showcase. */
interface DemoView {
	workspaces: NavWorkspaceItem[];
	activeWorkspaceId: string;
}

export default function SystemMenuSheetStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const allWorkspaces = useDemoNav();
	const { entries, record } = useCallbackLog();
	const [open, setOpen] = useState(false);
	const [chosenWorkspaceId, setChosenWorkspaceId] = useState<string | undefined>(undefined);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{ name: "appVersion", type: "input", label: "appVersion", defaultValue: "1.4.0" },
			{
				name: "workspaces",
				type: "select",
				label: t("shell.controls.workspaceCount"),
				options: ["3", "1"],
				defaultValue: "3",
			},
			{
				name: "userTile",
				type: "switch",
				label: t("shell.controls.userTile"),
				defaultValue: true,
			},
			{
				name: "tenantSwitcher",
				type: "switch",
				label: t("shell.controls.tenantSwitcher"),
				defaultValue: true,
			},
			{ name: "onSearch", type: "switch", label: "onSearch", defaultValue: true },
			{ name: "hideNavigation", type: "switch", label: "hideNavigation", defaultValue: false },
		],
		[t],
	);

	// How many workspaces the sheet gets is a setting of the showcase. The active one is taken among
	// those given: the one chosen before may be cut off.
	function view(props: Record<string, unknown>): DemoView {
		const workspaces = allWorkspaces.slice(0, Number(props.workspaces));
		const active = workspaces.find((workspace) => workspace.id === chosenWorkspaceId);
		return { workspaces, activeWorkspaceId: (active ?? workspaces[0])?.id ?? "" };
	}

	return (
		<div className="space-y-8">
			<StandHeader
				title="SystemMenuSheet"
				lead={<InlineText text={t("systemMenuSheet.lead")} />}
				component="system-menu-sheet"
			/>

			<ComponentShowcase
				title="SystemMenuSheet"
				description={t("systemMenuSheet.description")}
				controls={controls}
				renderPreview={(props) => {
					const { workspaces, activeWorkspaceId } = view(props);

					return (
						<>
							<Button onClick={() => setOpen(true)}>{t("systemMenuSheet.open")}</Button>

							{/* No frame, on purpose: the sheet is drawn in a portal over the whole window. */}
							<SystemMenuSheet
								open={open}
								onClose={() => {
									record("onClose");
									setOpen(false);
								}}
								workspaces={workspaces}
								activeWorkspaceId={activeWorkspaceId}
								onSelectWorkspace={(workspaceId) => {
									record("onSelectWorkspace", workspaceId);
									setChosenWorkspaceId(workspaceId);
								}}
								tenantSwitcher={props.tenantSwitcher ? <DemoTenantSwitcher /> : undefined}
								hideNavigation={Boolean(props.hideNavigation)}
								userTile={props.userTile ? <DemoUserTile /> : undefined}
								onSearch={props.onSearch ? (query) => record("onSearch", query) : undefined}
								appVersion={String(props.appVersion ?? "")}
							/>
						</>
					);
				}}
				renderValue={(props) => ({ open, activeWorkspaceId: view(props).activeWorkspaceId })}
			/>

			<CallbackLog entries={entries} />

			<ShowcasePanel title={t("systemMenuSheet.notes.title")}>
				<ProseList
					items={[
						t("systemMenuSheet.notes.sheet"),
						t("systemMenuSheet.notes.order"),
						t("systemMenuSheet.notes.search"),
						t("systemMenuSheet.notes.workspaces"),
						t("systemMenuSheet.notes.version"),
						t("systemMenuSheet.notes.toggles"),
					]}
				/>
			</ShowcasePanel>
		</div>
	);
}
