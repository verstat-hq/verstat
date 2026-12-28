import { LinesSkeleton, LoadFailed } from "@verstat/dataset";
import { useTranslation } from "@verstat/i18n";
import { SegmentedControl } from "@verstat/ui";
import { useState } from "react";
import { CodeBlock } from "../../../article/CodeBlock";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { Root } from "../samples/Root";
import { useRepairItems } from "../samples/use-repair-items";

/** One repair as it came from the server, and beside it what the projection made of it. */
export function ProjectionDemo(): React.ReactElement {
	const { t } = useTranslation("datasetProjection");

	return (
		<ShowcasePanel title={t("projection.live.title")} lead={t("projection.live.lead")}>
			<Root>
				<RecordAndItem />
			</Root>
		</ShowcasePanel>
	);
}

/** How many of the last repairs there are to choose from. */
const SHOWN = 4;

function RecordAndItem(): React.ReactElement {
	const { t } = useTranslation("datasetProjection");
	const { items, records, isReady, error, reload } = useRepairItems("repairItems");
	const [chosen, setChosen] = useState<string | null>(null);

	if (!isReady) return error ? <LoadFailed onRetry={reload} size="sm" /> : <LinesSkeleton />;

	const shown = items.slice(0, SHOWN);
	const item = shown.find((it) => it.id === chosen) ?? shown[0];

	return (
		<div className="space-y-4">
			<SegmentedControl
				items={shown.map(({ id, number }) => ({ id, number }))}
				itemValue="id"
				itemLabel="number"
				value={item?.id ?? null}
				onChange={(id) => setChosen(id as string)}
			/>
			<div className="grid gap-4 md:grid-cols-2">
				<CodeBlock
					label={t("projection.live.record")}
					className="max-h-96"
					value={records.find((record) => record.id === item?.id)}
				/>
				<CodeBlock label={t("projection.live.item")} className="max-h-96" value={item} />
			</div>
		</div>
	);
}
