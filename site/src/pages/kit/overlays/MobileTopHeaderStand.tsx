import { useTranslation } from "@verstat/i18n";
import { MobileTopHeader } from "@verstat/ui";
import { useMemo } from "react";
import { InlineText } from "../../../article/InlineText";
import { ProseList } from "../../../article/ProseList";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { CallbackLog } from "./shell/CallbackLog";
import { DemoAccessory } from "./shell/DemoAccessory";
import { useCallbackLog } from "./shell/hooks/use-callback-log";
import { ScreenSkeleton } from "./shell/ScreenSkeleton";
import { ShellFrame } from "./shell/ShellFrame";

export default function MobileTopHeaderStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const { entries, record } = useCallbackLog();

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "title",
				type: "input",
				label: "title",
				defaultValue: t("shell.nav.module.repairs"),
			},
			{ name: "onOpenSearch", type: "switch", label: "onOpenSearch", defaultValue: true },
			{
				name: "accessory",
				type: "switch",
				label: t("mobileTopHeader.controls.accessory"),
				defaultValue: false,
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader
				title="MobileTopHeader"
				lead={<InlineText text={t("mobileTopHeader.lead")} />}
				component="mobile-top-header"
			/>

			<ComponentShowcase
				title="MobileTopHeader"
				description={t("mobileTopHeader.description")}
				controls={controls}
				renderPreview={(props) => (
					<ShellFrame fixedLayout="mobile" size="strip">
						<div className="flex h-full flex-col">
							<MobileTopHeader
								title={String(props.title ?? "")}
								onOpenSystemMenu={() => record("onOpenSystemMenu")}
								onOpenSearch={props.onOpenSearch ? () => record("onOpenSearch") : undefined}
								accessory={props.accessory ? <DemoAccessory /> : undefined}
							/>
							<ScreenSkeleton className="min-h-0 flex-1 p-4" />
						</div>
					</ShellFrame>
				)}
			/>

			<CallbackLog entries={entries} />

			<ShowcasePanel title={t("mobileTopHeader.notes.title")}>
				<ProseList
					items={[
						t("mobileTopHeader.notes.caption"),
						t("mobileTopHeader.notes.menu"),
						t("mobileTopHeader.notes.search"),
						t("mobileTopHeader.notes.accessory"),
						t("mobileTopHeader.notes.flow"),
					]}
				/>
			</ShowcasePanel>
		</div>
	);
}
