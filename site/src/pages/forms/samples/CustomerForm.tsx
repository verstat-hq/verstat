import {
	type EntityAttributes,
	EntityFormShell,
	Field,
	type QuickCreateFormProps,
	useEntityForm,
} from "@verstat/forms";
import { useTranslation } from "@verstat/i18n";
import { useMemo } from "react";
import { type Customer, customerModel } from "./customer-model";
import { useCustomers } from "./customers";

/** An ordinary form of an entity: the "+" of a select opens it, and so does a screen. */
export default function CustomerForm({
	onSaved,
	onClose,
	...shell
}: QuickCreateFormProps<Customer>) {
	const { t } = useTranslation("formsSelects");
	const attributes = useMemo<EntityAttributes<typeof customerModel>>(
		() => ({
			name: { label: t("selects.customer.name") },
			city: { label: t("selects.customer.city") },
		}),
		[t],
	);
	const form = useEntityForm({
		model: customerModel,
		attributes,
		entity: useCustomers(),
		onSaved,
		onClose,
	});

	return (
		<EntityFormShell form={form} title={t("selects.customer.create")} {...shell}>
			<Field name="name" />
			<Field name="city" />
		</EntityFormShell>
	);
}
