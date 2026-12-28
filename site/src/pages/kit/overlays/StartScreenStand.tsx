import { useTranslation } from "@verstat/i18n";
import { Button, StartScreen } from "@verstat/ui";
import { RotateCcw } from "@verstat/ui/icons";
import { useState } from "react";
import { InlineText } from "../../../article/InlineText";
import { ProseList } from "../../../article/ProseList";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { ShellFrame } from "./shell/ShellFrame";

export default function StartScreenStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const [opening, setOpening] = useState(0);

	return (
		<div className="space-y-8">
			<StandHeader
				title="StartScreen"
				lead={<InlineText text={t("startScreen.lead")} />}
				component="start-screen"
			/>

			<ShowcasePanel title={t("startScreen.sample.title")} lead={t("startScreen.sample.lead")}>
				<div className="flex flex-col items-center gap-4">
					<Button
						variant="outlined"
						icon={<RotateCcw className="size-4" />}
						onClick={() => setOpening((count) => count + 1)}
					>
						{t("startScreen.sample.again")}
					</Button>
					<ShellFrame fixedLayout="desktop" size="strip">
						{/* The height of the frame instead of the height of the browser's window. */}
						<StartScreen key={opening} className="h-full min-h-full" />
					</ShellFrame>
				</div>
			</ShowcasePanel>

			<ShowcasePanel title={t("startScreen.notes.title")}>
				<ProseList items={[t("startScreen.notes.start"), t("startScreen.notes.silence")]} />
			</ShowcasePanel>
		</div>
	);
}
