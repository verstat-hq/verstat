import { useTranslation } from "@verstat/i18n";
import {
	Button,
	type NavWorkspaceItem,
	pressable,
	SystemMenuSheet,
	type SystemMenuSlot,
} from "@verstat/ui";
import { useMemo, useState } from "react";
import { InterfaceSwitches } from "../../../app/InterfaceSwitches";
import { InlineText } from "../../../article/InlineText";
import { ProseList } from "../../../article/ProseList";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { CallbackLog } from "./shell/CallbackLog";
import { DemoSearchField } from "./shell/DemoSearchField";
import { DemoStack } from "./shell/DemoStack";
import { DemoTenantSwitcher } from "./shell/DemoTenantSwitcher";
import { DemoUserTile } from "./shell/DemoUserTile";
import { DemoVersion } from "./shell/DemoVersion";
import { useCallbackLog } from "./shell/hooks/use-callback-log";
import { useDemoNav } from "./shell/hooks/use-demo-nav";

/** What the sheet gets with the current settings of the showcase. */
interface DemoView {
	workspaces: NavWorkspaceItem[];
	activeWorkspaceId: string;
}

/**
 * The content of the sheet as the page puts it together: the tile, the switches of the theme and
 * the language, a line of a search, a switcher and the version. As a function, it gets the way to
 * close the menu, and the tile becomes a button that leads away and closes it, as a tile that opens
 * the profile would.
 */
function menuContent(props: Record<string, unknown>): SystemMenuSlot | undefined {
	const version = String(props.version ?? "");
	const switches = Boolean(props.switches);
	const searchLine = Boolean(props.searchLine);
	const switcher = Boolean(props.switcher);

	function parts(tile: React.ReactNode): React.ReactElement {
		return (
			<DemoStack>
				{tile}
				{switches && <InterfaceSwitches />}
				{searchLine && <DemoSearchField />}
				{switcher && <DemoTenantSwitcher />}
				{version !== "" && <DemoVersion version={version} />}
			</DemoStack>
		);
	}

	if (props.close) {
		return ({ close }) =>
			parts(
				<button
					type="button"
					{...pressable("item")}
					onClick={close}
					className="block w-full text-left"
				>
					<DemoUserTile />
				</button>,
			);
	}
	if (props.tile || switches || searchLine || switcher || version !== "") {
		return parts(props.tile ? <DemoUserTile /> : null);
	}
	return undefined;
}

export default function SystemMenuSheetStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const allWorkspaces = useDemoNav();
	const { entries, record } = useCallbackLog();
	const [open, setOpen] = useState(false);
	const [chosenWorkspaceId, setChosenWorkspaceId] = useState<string | undefined>(undefined);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "version",
				type: "input",
				label: t("systemMenuSheet.controls.version"),
				defaultValue: "1.4.0",
			},
			{
				name: "workspaces",
				type: "select",
				label: t("shell.controls.workspaceCount"),
				options: ["3", "1"],
				defaultValue: "3",
			},
			{
				name: "tile",
				type: "switch",
				label: t("systemMenuSheet.controls.tile"),
				defaultValue: true,
			},
			{
				name: "switcher",
				type: "switch",
				label: t("systemMenuSheet.controls.switcher"),
				defaultValue: true,
			},
			{
				name: "searchLine",
				type: "switch",
				label: t("systemMenuSheet.controls.searchLine"),
				defaultValue: true,
			},
			{
				name: "switches",
				type: "switch",
				label: t("systemMenuSheet.controls.switches"),
				defaultValue: true,
			},
			{
				name: "close",
				type: "switch",
				label: t("systemMenuSheet.controls.close"),
				defaultValue: false,
			},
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
								hideNavigation={Boolean(props.hideNavigation)}
							>
								{menuContent(props)}
							</SystemMenuSheet>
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
						t("systemMenuSheet.notes.content"),
						t("systemMenuSheet.notes.workspaces"),
						t("systemMenuSheet.notes.version"),
						t("systemMenuSheet.notes.toggles"),
					]}
				/>
			</ShowcasePanel>
		</div>
	);
}
