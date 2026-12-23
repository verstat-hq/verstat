import { useTranslation } from "@verstat/i18n";
import { Button } from "@verstat/ui";
import { useState } from "react";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { CoveredListExample } from "./virtual-list/CoveredListExample";
import { JumpExample } from "./virtual-list/JumpExample";
import { PageListExample } from "./virtual-list/PageListExample";
import { VolumeExample } from "./virtual-list/VolumeExample";

/**
 * The stand of the list: ready scenarios, not a showcase with settings of props. The list needs
 * thousands of rows, groups and the actions of a consumer, and a switch for each prop shows none of
 * it. A scenario has its own few controls, by its meaning: the volume and the groups, going to a
 * record, a bar on top of the list. The last one, a list that scrolls with the page, takes the page
 * itself, so it is shown by a button.
 */
export default function VirtualListStand(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	const [pageList, setPageList] = useState(false);

	return (
		<div className="space-y-8">
			<StandHeader title="VirtualList" lead={t("virtualList.lead")} component="virtual-list" />

			<ShowcasePanel title={t("virtualList.volume.title")} lead={t("virtualList.volume.lead")}>
				<VolumeExample />
			</ShowcasePanel>

			<ShowcasePanel title={t("virtualList.jump.title")} lead={t("virtualList.jump.lead")}>
				<JumpExample />
			</ShowcasePanel>

			<ShowcasePanel title={t("virtualList.covered.title")} lead={t("virtualList.covered.lead")}>
				<CoveredListExample />
			</ShowcasePanel>

			<ShowcasePanel title={t("virtualList.page.title")} lead={t("virtualList.page.lead")}>
				<Button variant="tonal" onClick={() => setPageList((shown) => !shown)}>
					{pageList ? t("virtualList.page.hide") : t("virtualList.page.show")}
				</Button>
			</ShowcasePanel>

			{/* Outside the block: its frame clips what doesn't fit, and what sticks in the list would hold
			    to the frame, not to the page. */}
			{pageList && <PageListExample />}
		</div>
	);
}
