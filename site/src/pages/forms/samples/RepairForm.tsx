import { EntityFormShell, Field, useEntityForm } from "@verstat/forms";
import { useTranslation } from "@verstat/i18n";
import { FormSection } from "@verstat/ui";
import { useRepairAttributes } from "./repair-attributes";
import { type Repair, repairModel } from "./repair-model";
import { repairsPort } from "./repairs-port";

export interface RepairFormProps {
	/** Given: a change of that repair. Not given: a new one. */
	repairId?: string | null;
	onSaved: (repair: Repair) => void;
	onClose: (changed: boolean) => void;
	open?: boolean;
	onExited?: () => void;
}

export function RepairForm({ repairId, onSaved, onClose, ...shell }: RepairFormProps) {
	const { t } = useTranslation("formsForm");
	const form = useEntityForm({
		model: repairModel,
		attributes: useRepairAttributes(),
		port: repairsPort,
		entityId: repairId,
		onSaved,
		onClose,
	});

	return (
		<EntityFormShell
			form={form}
			title={t(form.mode === "edit" ? "form.window.edit" : "form.window.create")}
			{...shell}
		>
			<FormSection columns={2}>
				<Field name="number" />
				<Field name="status" />
				<Field name="device" />
				<Field name="customerId" />
				<Field name="dueDate" />
				<Field name="hours" />
			</FormSection>
			<Field name="problem" minRows={3} />
			<Field name="warranty" />
		</EntityFormShell>
	);
}
