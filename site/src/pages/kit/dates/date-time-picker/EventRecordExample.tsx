import { useTranslation } from "@verstat/i18n";
import { Button, DateTimePicker, FormShell, useDateFormatter, useOverlayState } from "@verstat/ui";
import { type IsoDateTime, toIsoDateTime } from "@verstat/values";
import { useState } from "react";
import { CodeBlock } from "../../../../article/CodeBlock";

/** The record of an event as it goes to the API. */
interface EventRecord {
	happenedAt: IsoDateTime | null;
}

/** The moment of a record as it comes back from the API: the JSON parsed, the moment branded. */
function readBack(json: string): IsoDateTime | null {
	const record = JSON.parse(json) as { happenedAt: string | null };
	return record.happenedAt ? toIsoDateTime(record.happenedAt) : null;
}

/**
 * A form that saves the moment of an event and reads it back, as a form of a product does with its
 * API: the record goes out as JSON, and the form opens on what came back. The site has no server,
 * so the API here is the JSON kept on the page; the way there and back is the same.
 */
export function EventRecordExample(): React.ReactElement {
	const { t } = useTranslation("kitDates");
	const formatter = useDateFormatter();
	const form = useOverlayState();
	// What the API keeps: the record as it went over the wire.
	const [stored, setStored] = useState<string | null>(null);
	const [draft, setDraft] = useState<IsoDateTime | null>(null);
	const moment = stored ? readBack(stored) : null;

	function open(): void {
		setDraft(moment);
		form.open();
	}

	function save(): void {
		const record: EventRecord = { happenedAt: draft };
		setStored(JSON.stringify(record));
		form.close();
	}

	return (
		<div className="flex flex-col items-start gap-3">
			<Button variant="outlined" onClick={open}>
				{t("dateTimePicker.record.open")}
			</Button>

			{form.canRender && (
				<FormShell
					open={form.isActive}
					onClose={form.close}
					onExited={form.onExited}
					title={t("dateTimePicker.record.heading")}
					primaryAction={{ label: t("dateTimePicker.record.save"), onClick: save }}
					secondaryAction={{ label: t("dateTimePicker.record.cancel"), onClick: form.close }}
				>
					<DateTimePicker
						label={t("dateTimePicker.record.field")}
						helperText={t("dateTimePicker.record.fieldHint")}
						value={draft}
						onChange={setDraft}
						minuteStep={1}
						clearable
					/>
				</FormShell>
			)}

			{stored && (
				<div className="w-full space-y-3">
					<CodeBlock label={t("dateTimePicker.record.stored")} code={stored} />
					{moment && (
						<p className="text-sm text-on-surface">
							{t("dateTimePicker.record.readBack", {
								timeZone: formatter.timeZone,
								moment: formatter.formatDateTime(moment),
							})}
						</p>
					)}
				</div>
			)}
		</div>
	);
}
