import { Value, ValueList, ValueProvider, ValueRow } from "@verstat/forms";
import { useTranslation } from "@verstat/i18n";
import { useDateFormatter } from "@verstat/ui";
import { useRepairAttributes } from "./repair-attributes";
import { type Repair, repairModel } from "./repair-model";

export interface RepairValuesProps {
	repair: Repair;
	/** The title of the linked record: the repair holds its identifier alone. */
	customerName?: string;
}

export function RepairValues({ repair, customerName }: RepairValuesProps) {
	const { t } = useTranslation("formsValues");
	const { formatDateTime } = useDateFormatter();

	return (
		<ValueProvider model={repairModel} attributes={useRepairAttributes()} entity={repair}>
			<ValueList>
				<Value name="number" />
				<Value name="status" />
				<Value name="device" />
				<Value name="customerId">{customerName}</Value>
				<Value name="dueDate" />
				<Value name="hours" />
				<Value name="warranty" />
				<Value name="problem" />
				{/* a managed field has no attribute: its line is written by hand */}
				<ValueRow label={t("values.updatedAt")}>{formatDateTime(repair.updatedAt)}</ValueRow>
			</ValueList>
		</ValueProvider>
	);
}
