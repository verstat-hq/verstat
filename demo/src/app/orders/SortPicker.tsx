import { useTranslation } from "@verstat/i18n";
import { Button, PickerWrapper, RadioGroup, SegmentedControl, type TableSort } from "@verstat/ui";
import { ArrowDownUp } from "@verstat/ui/icons";
import { useState } from "react";
import { patchParams } from "../route";
import type { SortKey } from "./filters";

const KEYS: readonly SortKey[] = ["time", "sum", "client", "master", "status"];

/** What the list goes by: chosen in a panel, and put to work by its button. */
export function SortPicker({ sort }: { sort: TableSort | null }): React.ReactElement {
	const { t } = useTranslation("orders");
	const [isOpen, setIsOpen] = useState(false);
	const present = { column: sort?.column ?? "time", direction: sort?.direction ?? "asc" };
	const [draft, setDraft] = useState(present);

	function toggle(next: boolean): void {
		if (next) setDraft(present);
		setIsOpen(next);
	}
	function apply(): void {
		const isDefault = draft.column === "time" && draft.direction === "asc";
		patchParams({ sort: isDefault ? null : `${draft.column}.${draft.direction}` });
		setIsOpen(false);
	}

	return (
		<PickerWrapper
			open={isOpen}
			onOpenChange={toggle}
			title={t("sorting")}
			onApply={apply}
			onRevert={() => setIsOpen(false)}
			revertLabel={t("cancel")}
			trigger={
				<Button variant="text" size="sm" icon={<ArrowDownUp className="size-4" />}>
					{t(`sortBy.${present.column as SortKey}`)}
				</Button>
			}
		>
			<div className="flex w-full flex-col gap-3 sm:w-72">
				<RadioGroup
					aria-label={t("sorting")}
					items={KEYS.map((value) => ({ value, label: t(`sortBy.${value}`) }))}
					value={draft.column}
					onChange={(column) => setDraft((now) => ({ ...now, column: String(column ?? "time") }))}
				/>
				<SegmentedControl
					aria-label={t("direction")}
					fullWidthItems
					items={[
						{ value: "asc", label: t("ascending") },
						{ value: "desc", label: t("descending") },
					]}
					value={draft.direction}
					onChange={(direction) => setDraft((now) => ({ ...now, direction }))}
				/>
			</div>
		</PickerWrapper>
	);
}
