import { useTranslation } from "@verstat/i18n";
import { useState } from "react";
import { CodeBlock } from "../../../article/CodeBlock";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { BookingFields } from "../samples/BookingFields";

/** A form on the page, with a field of every type, and the body it sends. */
export function FieldsDemo(): React.ReactElement {
	const { t } = useTranslation("formsFields");
	const [body, setBody] = useState<Record<string, unknown> | null>(null);

	return (
		<ShowcasePanel
			title={t("fields.live.title")}
			lead={t("fields.live.lead")}
			className="space-y-6"
		>
			<BookingFields onSubmit={setBody} />
			<CodeBlock
				label={t("fields.live.sent")}
				{...(body ? { value: body } : { code: t("fields.live.nothing") })}
			/>
		</ShowcasePanel>
	);
}
