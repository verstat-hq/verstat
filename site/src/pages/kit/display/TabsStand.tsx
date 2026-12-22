import { useTranslation } from "@verstat/i18n";
import { type TabItem, Tabs, type TabValue } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { StandHeader } from "../../../showcase/StandHeader";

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

export default function TabsStand(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	const [activeTab, setActiveTab] = useState<TabValue>("all");

	const items = useMemo<TabItem[]>(
		() => [
			{ id: "all", label: t("tabs.items.all"), badge: 12 },
			{ id: "active", label: t("tabs.items.active"), badge: 5 },
			{ id: "completed", label: t("tabs.items.completed") },
			{ id: "cancelled", label: t("tabs.items.cancelled"), disabled: true },
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="Tabs" lead={t("tabs.lead")} component="tabs" />

			<ComponentShowcase
				title="Tabs"
				description={t("tabs.description")}
				controls={CONTROLS}
				renderPreview={(props) => (
					<div className="w-full max-w-md space-y-4">
						<Tabs
							items={items}
							value={activeTab}
							onChange={(val) => setActiveTab(val)}
							variant={props.variant as "underline" | "segmented"}
							size={props.size as "sm" | "md" | "lg"}
							fullWidth={props.fullWidth as boolean}
						/>

						<div className="p-4 rounded-container bg-surface-container border border-outline-variant/30 text-xs font-mono text-on-surface-variant">
							{t("tabs.activeTab")} <span className="text-primary font-bold">{activeTab}</span>
						</div>
					</div>
				)}
				renderValue={() => ({
					activeTab,
				})}
			/>
		</div>
	);
}
