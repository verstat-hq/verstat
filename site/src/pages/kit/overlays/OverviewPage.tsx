import { useTranslation } from "@verstat/i18n";
import { keyOf, navKeys } from "../../../app/nav";
import { KIT_WORKSPACE, OVERVIEW_TAB, STRUCTURE } from "../../../app/structure";
import { InlineText } from "../../../article/InlineText";
import { PageLink } from "../../../article/PageLink";
import { DemoNote } from "../../../showcase/DemoNote";
import { StandHeader } from "../../../showcase/StandHeader";

const GROUP = "overlays";

/**
 * The components of the group, by their tabs and in their order: the overlays, the shell, the
 * switches. The structure of the site is the one source of them.
 */
const COMPONENTS: readonly string[] =
	STRUCTURE.find((workspace) => workspace.id === KIT_WORKSPACE)
		?.modules.find((module) => module.id === GROUP)
		?.tabs?.filter((tab) => tab !== OVERVIEW_TAB) ?? [];

/**
 * The overview of the group of overlays and the shell: each component by the label of its tab, a
 * line on what it is for, and a link to its stand.
 */
export default function OverviewPage(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const { t: tNav } = useTranslation("nav");

	return (
		<div className="space-y-8">
			<div>
				<StandHeader
					title={tNav(navKeys.module(KIT_WORKSPACE, GROUP) as never)}
					lead={<InlineText text={t("overview.lead")} />}
				/>
				<DemoNote />
			</div>

			<ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
				{COMPONENTS.map((tab) => (
					<li
						key={tab}
						className="space-y-1.5 rounded-container border border-outline-variant bg-surface p-4"
					>
						<PageLink to={`/${KIT_WORKSPACE}/${GROUP}/${tab}`}>
							{tNav(navKeys.tab(tab) as never)}
						</PageLink>
						<p className="text-on-surface-variant text-sm leading-relaxed">
							<InlineText text={t(`overview.${keyOf(tab)}` as never)} />
						</p>
					</li>
				))}
			</ul>
		</div>
	);
}
