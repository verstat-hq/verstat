import { useTranslation } from "@verstat/i18n";
import { Button, FormShell, Input, useOverlayState } from "@verstat/ui";
import type { PlainDate } from "@verstat/values";
import { useState } from "react";
import { ExampleValue } from "../../../../showcase/ExampleValue";
import { BirthDateField } from "./BirthDateField";

/** The record the form saves. */
interface Customer {
	name: string;
	birthDate: PlainDate | null;
}

/**
 * A field of a date of birth inside the modal of a form: `FormShell` is `persistent`, so `Esc` must
 * close the panel of the picker and leave the form with what was entered. Each opening edits the
 * record saved last; "Cancel" drops the changes.
 */
export function BirthDateFormExample(): React.ReactElement {
	const { t } = useTranslation("kitDates");
	const form = useOverlayState();
	const [saved, setSaved] = useState<Customer | null>(null);
	const [name, setName] = useState("");
	const [birthDate, setBirthDate] = useState<PlainDate | null>(null);

	function open(): void {
		setName(saved?.name ?? "");
		setBirthDate(saved?.birthDate ?? null);
		form.open();
	}

	function save(): void {
		setSaved({ name, birthDate });
		form.close();
	}

	return (
		<div className="flex flex-col items-start gap-3">
			<Button variant="outlined" onClick={open}>
				{t("datePicker.form.open")}
			</Button>

			{form.canRender && (
				<FormShell
					open={form.isActive}
					onClose={form.close}
					onExited={form.onExited}
					title={t("datePicker.form.heading")}
					primaryAction={{ label: t("datePicker.form.save"), onClick: save }}
					secondaryAction={{ label: t("datePicker.form.cancel"), onClick: form.close }}
				>
					<div className="space-y-4">
						<Input
							label={t("datePicker.form.name")}
							value={name}
							onChange={(event) => setName(event.target.value)}
						/>
						<BirthDateField
							label={t("datePicker.form.birthDate")}
							value={birthDate}
							onChange={setBirthDate}
						/>
					</div>
				</FormShell>
			)}

			<ExampleValue name="saved" value={saved} />
		</div>
	);
}
