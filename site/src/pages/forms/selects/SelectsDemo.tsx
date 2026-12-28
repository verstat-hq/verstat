import { useTranslation } from "@verstat/i18n";
import { useState } from "react";
import { CodeBlock } from "../../../article/CodeBlock";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { useLogText } from "../../api-client/demo/log";
import { customersServer } from "../demo/customers-server";
import { CustomerSelect } from "../samples/CustomerSelect";

/** The select outside a form, with the requests it makes. */
export function SelectsDemo(): React.ReactElement {
	const { t } = useTranslation("formsSelects");
	const [customerId, setCustomerId] = useState<string | null>(null);
	const requests = useLogText(customersServer.log);

	return (
		<ShowcasePanel
			title={t("selects.live.title")}
			lead={t("selects.live.lead")}
			className="space-y-6"
		>
			<div className="max-w-md">
				<CustomerSelect
					label={t("selects.live.label")}
					value={customerId}
					onChange={(value) => setCustomerId(value as string | null)}
					creatable
				/>
			</div>
			<CodeBlock label={t("selects.live.value")} value={customerId} />
			<CodeBlock
				label={t("selects.live.requests")}
				code={requests}
				className="whitespace-pre-wrap break-words"
			/>
		</ShowcasePanel>
	);
}
