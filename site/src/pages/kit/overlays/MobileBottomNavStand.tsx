import { useTranslation } from "@verstat/i18n";
import { MobileBottomNav } from "@verstat/ui";
import { useMemo, useState } from "react";
import { InlineText } from "../../../article/InlineText";
import { ProseList } from "../../../article/ProseList";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { CallbackLog } from "./shell/CallbackLog";
import { useCallbackLog } from "./shell/hooks/use-callback-log";
import { useDemoNav } from "./shell/hooks/use-demo-nav";
import { ScreenSkeleton } from "./shell/ScreenSkeleton";
import { ShellFrame } from "./shell/ShellFrame";

export default function MobileBottomNavStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const workspaces = useDemoNav();
	const { entries, record } = useCallbackLog();
	const [chosenModuleId, setChosenModuleId] = useState<string | undefined>(undefined);

	// The modules of two workspaces in a row, eight of them: the bar needs more than five for its
	// limit to be seen.
	const allModules = useMemo(
		() => workspaces.slice(0, 2).flatMap((workspace) => workspace.modules),
		[workspaces],
	);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "modules",
				type: "select",
				label: t("mobileBottomNav.controls.moduleCount"),
				options: ["5", "3", "7"],
				defaultValue: "5",
			},
		],
		[t],
	);

	/** The active module among those given to the bar: the one chosen before may be cut off. */
	function activeModuleOf(props: Record<string, unknown>): string {
		const modules = allModules.slice(0, Number(props.modules));
		return modules.find((module) => module.id === chosenModuleId)?.id ?? modules[0]?.id ?? "";
	}

	return (
		<div className="space-y-8">
			<StandHeader
				title="MobileBottomNav"
				lead={<InlineText text={t("mobileBottomNav.lead")} />}
				component="mobile-bottom-nav"
			/>

			<ComponentShowcase
				title="MobileBottomNav"
				description={t("mobileBottomNav.description")}
				controls={controls}
				renderPreview={(props) => (
					<ShellFrame fixedLayout="mobile" size="strip">
						<div className="flex h-full flex-col">
							<ScreenSkeleton className="min-h-0 flex-1 overflow-hidden p-4" />
							<MobileBottomNav
								modules={allModules.slice(0, Number(props.modules))}
								activeModuleId={activeModuleOf(props)}
								onSelectModule={(moduleId) => {
									record("onSelectModule", moduleId);
									setChosenModuleId(moduleId);
								}}
								onOpenSystemMenu={() => record("onOpenSystemMenu")}
							/>
						</div>
					</ShellFrame>
				)}
				renderValue={(props) => ({ activeModuleId: activeModuleOf(props) })}
			/>

			<CallbackLog entries={entries} />

			<ShowcasePanel title={t("mobileBottomNav.notes.title")}>
				<ProseList
					items={[
						t("mobileBottomNav.notes.limit"),
						t("mobileBottomNav.notes.handle"),
						t("mobileBottomNav.notes.select"),
						t("mobileBottomNav.notes.badge"),
						t("mobileBottomNav.notes.flow"),
					]}
				/>
			</ShowcasePanel>
		</div>
	);
}
