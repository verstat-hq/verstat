import { useTranslation } from "@verstat/i18n";
import { Input, type TabItem, type TabValue, TabView } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { StandHeader } from "../../../showcase/StandHeader";
import { TabViewLazyList } from "./TabViewLazyList";

// The labels of the settings are the names of the props, with nothing to translate: the set
// doesn't depend on the language, so it is made once, outside the component.
const CONTROLS: ShowcaseControl[] = [
	{
		name: "variant",
		type: "select",
		label: "variant",
		options: ["underline", "segmented"],
		defaultValue: "underline",
	},
	{
		name: "size",
		type: "select",
		label: "size",
		options: ["sm", "md", "lg"],
		defaultValue: "md",
	},
	{
		name: "fullWidth",
		type: "switch",
		label: "fullWidth",
		defaultValue: false,
	},
];

export default function TabViewStand(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	const [activeTab, setActiveTab] = useState<TabValue>("main");

	const items = useMemo<TabItem[]>(
		() => [
			{ id: "main", label: t("tabView.items.main") },
			{ id: "contacts", label: t("tabView.items.contacts") },
			{ id: "devices", label: t("tabView.items.devices"), badge: 3 },
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="TabView" lead={t("tabView.lead")} component="tab-view" />

			<ComponentShowcase
				title="TabView"
				description={t("tabView.description")}
				controls={CONTROLS}
				renderPreview={(props) => (
					<div className="w-full max-w-md">
						<TabView
							items={items}
							value={activeTab}
							onChange={(val) => setActiveTab(val)}
							variant={props.variant as "underline" | "segmented"}
							size={props.size as "sm" | "md" | "lg"}
							fullWidth={props.fullWidth as boolean}
						>
							{/* The fields have no `value`: the value lives in the DOM and outlives leaving the
							    tab while the panel is mounted, which is what the stand shows. */}
							<TabView.Panel id="main" className="space-y-3">
								<Input
									label={t("tabView.fields.firstName")}
									placeholder={t("tabView.fields.firstNamePlaceholder")}
								/>
								<Input
									label={t("tabView.fields.lastName")}
									placeholder={t("tabView.fields.lastNamePlaceholder")}
								/>
							</TabView.Panel>

							<TabView.Panel id="contacts" className="space-y-3">
								<Input label={t("tabView.fields.email")} placeholder="olena@example.com" />
							</TabView.Panel>

							<TabView.Panel id="devices" mount="lazy">
								<TabViewLazyList />
							</TabView.Panel>
						</TabView>
					</div>
				)}
				renderValue={() => ({
					activeTab,
				})}
			/>
		</div>
	);
}
