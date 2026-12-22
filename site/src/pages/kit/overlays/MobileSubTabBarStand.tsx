import { useTranslation } from "@verstat/i18n";
import { MobileSubTabBar } from "@verstat/ui";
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

export default function MobileSubTabBarStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const workspaces = useDemoNav();
	const { entries, record } = useCallbackLog();
	const [chosenTabId, setChosenTabId] = useState<string | undefined>(undefined);

	// The tabs of the module of repairs from the made-up navigation: five, some with badges.
	const allTabs = useMemo(() => workspaces[0]?.modules[0]?.tabs ?? [], [workspaces]);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "variant",
				type: "select",
				label: "variant",
				options: ["segmented", "underline"],
				defaultValue: "segmented",
			},
			{
				name: "tabs",
				type: "select",
				label: t("mobileSubTabBar.controls.tabCount"),
				options: ["5", "3", "1"],
				defaultValue: "5",
			},
		],
		[t],
	);

	/** The active tab among those shown: the one chosen before may be cut off. */
	function activeTabOf(props: Record<string, unknown>): string | undefined {
		const tabs = allTabs.slice(0, Number(props.tabs));
		return tabs.find((tab) => tab.id === chosenTabId)?.id ?? tabs[0]?.id;
	}

	return (
		<div className="space-y-8">
			<StandHeader
				title="MobileSubTabBar"
				lead={<InlineText text={t("mobileSubTabBar.lead")} />}
				component="mobile-sub-tab-bar"
			/>

			<ComponentShowcase
				title="MobileSubTabBar"
				description={t("mobileSubTabBar.description")}
				controls={controls}
				renderPreview={(props) => (
					<ShellFrame fixedLayout="mobile" size="strip">
						<div className="flex h-full flex-col">
							<MobileSubTabBar
								tabs={allTabs.slice(0, Number(props.tabs))}
								activeTabId={activeTabOf(props)}
								variant={props.variant as "segmented" | "underline"}
								onSelectTab={(tabId) => {
									record("onSelectTab", tabId);
									setChosenTabId(tabId);
								}}
							/>
							<ScreenSkeleton className="min-h-0 flex-1 p-4" />
						</div>
					</ShellFrame>
				)}
				renderValue={(props) => ({ activeTabId: activeTabOf(props) })}
			/>

			<CallbackLog entries={entries} />

			<ShowcasePanel title={t("mobileSubTabBar.notes.title")}>
				<ProseList
					items={[
						t("mobileSubTabBar.notes.variants"),
						t("mobileSubTabBar.notes.single"),
						t("mobileSubTabBar.notes.scroll"),
						t("mobileSubTabBar.notes.badge"),
						t("mobileSubTabBar.notes.state"),
					]}
				/>
			</ShowcasePanel>
		</div>
	);
}
