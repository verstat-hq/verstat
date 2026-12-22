import { useTranslation } from "@verstat/i18n";
import { Checkbox } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ExampleValue } from "../../../../showcase/ExampleValue";

/** A work in the list of the example. */
interface WorkOption {
	id: string;
	label: string;
}

/**
 * "Select all": the checkbox on top is made of the state of those below. When not all are checked,
 * it draws a dash through `indeterminate`; the checkbox doesn't work this state out itself, it is
 * counted by whoever knows the list.
 */
export function SelectAllExample(): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const [value, setValue] = useState<string[]>(["diagnostics"]);

	const works = useMemo<WorkOption[]>(
		() => [
			{ id: "diagnostics", label: t("checkbox.works.diagnostics") },
			{ id: "screen", label: t("checkbox.works.screen") },
			{ id: "battery", label: t("checkbox.works.battery") },
		],
		[t],
	);

	const all = value.length === works.length;
	const some = value.length > 0 && !all;

	function toggle(id: string, checked: boolean): void {
		setValue((prev) => (checked ? [...prev, id] : prev.filter((item) => item !== id)));
	}

	return (
		<>
			<div className="flex flex-col gap-1">
				<Checkbox
					label={t("checkbox.examples.selectAll.label")}
					checked={all}
					indeterminate={some}
					onChange={() => setValue(all ? [] : works.map((work) => work.id))}
				/>
				<div className="flex flex-col gap-1 pl-7">
					{works.map((work) => (
						<Checkbox
							key={work.id}
							size="sm"
							label={work.label}
							checked={value.includes(work.id)}
							onChange={(event) => toggle(work.id, event.target.checked)}
						/>
					))}
				</div>
			</div>
			<ExampleValue name="value" value={value} />
		</>
	);
}
