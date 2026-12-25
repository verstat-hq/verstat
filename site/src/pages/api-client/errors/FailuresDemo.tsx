import { ApiModule, BaseRepository, useEntity } from "@verstat/api-client";
import { useTranslation } from "@verstat/i18n";
import { Button, SegmentedControl } from "@verstat/ui";
import { useState } from "react";
import { CodeBlock } from "../../../article/CodeBlock";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { serviceModel } from "../../contract/samples/service-model";
import { type Behavior, DemoServer } from "../demo/demo-server";
import { useLogText } from "../demo/log";
import { channel } from "../demo/setup";
import { type CompanyOwner, companyPlace } from "../samples/company";

const BEHAVIORS: readonly Behavior[] = ["answers", "refuses", "unreachable"];
const OWNER: CompanyOwner = { companyId: "1" };

/** A server of its own, which a reader may break: the one of the other page goes on answering. */
const server = new DemoServer({
	createSchema: serviceModel.createSchema,
	records: { "/api/companies/1/services": [{ id: "s1", title: "Cleaning" }] },
	delay: 400,
});

class ServicesRepository extends BaseRepository<typeof serviceModel, CompanyOwner> {}
const repository = new ServicesRepository(new ApiModule(serviceModel, companyPlace, server));

/** What each failure of a reading leaves in the state of the hook and in the channel. */
export function FailuresDemo(): React.ReactElement {
	const { t } = useTranslation("apiClientFailures");
	const [behavior, setBehavior] = useState<Behavior>("refuses");
	const { getList, items, error, isLoadingList } = useEntity(repository, { owner: OWNER });
	const requests = useLogText(server.log);
	const reports = useLogText(channel);

	function read(times: number): void {
		server.behavior = behavior;
		for (let time = 0; time < times; time++) void getList();
	}

	return (
		<ShowcasePanel
			title={t("failures.live.title")}
			lead={t("failures.live.lead")}
			className="space-y-6"
		>
			<SegmentedControl
				label={t("failures.live.server")}
				items={BEHAVIORS.map((value) => ({ value, label: t(`failures.live.${value}`) }))}
				value={behavior}
				onChange={setBehavior}
			/>
			<div className="flex flex-wrap gap-3">
				<Button onClick={() => read(1)}>{t("failures.live.once")}</Button>
				<Button variant="outlined" onClick={() => read(2)}>
					{t("failures.live.twice")}
				</Button>
			</div>
			<CodeBlock
				label={t("failures.live.state")}
				value={{
					isLoadingList,
					items: items.length,
					error: error && {
						code: error.code,
						status: error.status,
						isRetryable: error.isRetryable,
					},
				}}
			/>
			<CodeBlock
				label={t("failures.live.channel")}
				code={reports}
				className="whitespace-pre-wrap break-words"
			/>
			<CodeBlock
				label={t("failures.live.requests")}
				code={requests}
				className="whitespace-pre-wrap break-words"
			/>
		</ShowcasePanel>
	);
}
