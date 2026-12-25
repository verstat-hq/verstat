import { useTranslation } from "@verstat/i18n";
import { keyOf, navKeys } from "../../../app/nav";
import { KIT_WORKSPACE, OVERVIEW_TAB, STRUCTURE } from "../../../app/structure";
import { InlineText } from "../../../article/InlineText";
import { PageLink } from "../../../article/PageLink";
import { DemoNote } from "../../../showcase/DemoNote";
import { StandHeader } from "../../../showcase/StandHeader";

const GROUP = "display";

/** The tabs of the components of the group, in the order of the navigation: the structure is their one source. */
const COMPONENT_TABS: readonly string[] = (
	STRUCTURE.find((workspace) => workspace.id === KIT_WORKSPACE)?.modules.find(
		(module) => module.id === GROUP,
	)?.tabs ?? []
).filter((tab) => tab !== OVERVIEW_TAB);

/**
 * The overview of the group: each component by the label of its tab, one line on what it is for,
 * and a link to its stand.
 */
export default function OverviewPage(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	const { t: tNav } = useTranslation("nav");

	return (
		<div className="space-y-8">
			<div>
				<StandHeader title={tNav("module.kit.display")} lead={t("overview.lead")} />
				<DemoNote />
			</div>

			<ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
				{COMPONENT_TABS.map((tab) => (
					<li
						key={tab}
						className="space-y-1 rounded-container border border-outline-variant bg-surface px-5 py-4"
					>
						<PageLink to={`/${KIT_WORKSPACE}/${GROUP}/${tab}`}>
							{tNav(navKeys.tab(tab) as never)}
						</PageLink>
						<p className="text-on-surface-variant text-sm">
							{/* The key is made of the tab, so it isn't checked by the types. */}
							<InlineText text={t(`overview.${keyOf(tab)}` as never)} />
						</p>
					</li>
				))}
			</ul>
		</div>
	);
}
