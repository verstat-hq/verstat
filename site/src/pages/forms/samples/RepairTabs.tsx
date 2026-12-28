import { Field, FormTabPanel, FormTabs } from "@verstat/forms";
import { useTranslation } from "@verstat/i18n";

/** The layout of a repair in two tabs: it stands in `EntityFormShell`, as any other. */
export function RepairTabs() {
	const { t } = useTranslation("formsFields");

	return (
		<FormTabs
			items={[
				{ id: "main", label: t("fields.tabs.main") },
				{ id: "work", label: t("fields.tabs.work") },
			]}
		>
			<FormTabPanel id="main" className="space-y-6">
				<Field name="number" />
				<Field name="device" />
			</FormTabPanel>
			<FormTabPanel id="work" className="space-y-6">
				<Field name="hours" />
				<Field name="problem" />
			</FormTabPanel>
		</FormTabs>
	);
}
