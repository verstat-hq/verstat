import { useTranslation } from "@verstat/i18n";
import { CodeBlock } from "../../../article/CodeBlock";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { useWorkshop } from "../demo/workshop-server";
import { RepairSearch } from "../samples/RepairSearch";
import { Root } from "../samples/Root";

/** The panel of the filters, and what the server was asked for by them. */
export function GlobalFiltersDemo(): React.ReactElement {
	const { t } = useTranslation("datasetGlobal");
	const { last } = useWorkshop();

	return (
		<ShowcasePanel
			title={t("global.live.title")}
			lead={t("global.live.lead")}
			className="space-y-6"
		>
			<Root>
				<RepairSearch />
			</Root>
			<CodeBlock
				label={t("global.live.query")}
				{...(last ? { value: last.query } : { code: t("global.live.nothing") })}
			/>
			<p role="status" className="text-on-surface">
				{t("global.live.returned", { count: last?.returned ?? 0 })}
			</p>
		</ShowcasePanel>
	);
}
