import { useTranslation } from "@verstat/i18n";
import { Badge, Button, SettingsRow, SettingsSection, Switch } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

export default function SettingsSectionStand(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	const [letters, setLetters] = useState<boolean | null>(true);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "title",
				type: "input",
				label: "title",
				defaultValue: t("settingsSection.sample.title"),
			},
			{ name: "description", type: "input", label: "description", defaultValue: "" },
			{
				name: "rowTitle",
				type: "input",
				label: "SettingsRow title",
				defaultValue: t("settingsSection.sample.password"),
			},
			{
				name: "rowDescription",
				type: "input",
				label: "SettingsRow description",
				defaultValue: t("settingsSection.sample.passwordHint"),
			},
			{
				name: "action",
				type: "input",
				label: "SettingsRow action",
				defaultValue: t("settingsSection.sample.change"),
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader
				title="SettingsSection"
				lead={t("settingsSection.lead")}
				component="settings-section"
			/>

			<ComponentShowcase
				title="SettingsSection"
				description={t("settingsSection.description")}
				controls={controls}
				renderPreview={(props) => (
					<SettingsSection
						className="w-full max-w-xl"
						title={String(props.title)}
						description={String(props.description) || undefined}
					>
						<SettingsRow
							title={String(props.rowTitle)}
							description={String(props.rowDescription) || undefined}
							action={
								props.action ? (
									<Button variant="outlined">{String(props.action)}</Button>
								) : undefined
							}
						/>
						<SettingsRow
							title={t("settingsSection.sample.email")}
							description="olena@example.com"
						/>
					</SettingsSection>
				)}
			/>

			<ShowcasePanel title={t("settingsSection.rows.title")} lead={t("settingsSection.rows.lead")}>
				<SettingsSection className="max-w-xl" title={t("settingsSection.rows.section")}>
					<SettingsRow
						title={t("settingsSection.sample.email")}
						description="olena.kravets.workshop.on.the.corner@a-rather-long-domain.example.com"
						action={<Button variant="outlined">{t("settingsSection.rows.sendAgain")}</Button>}
					/>
					<SettingsRow
						title={t("settingsSection.rows.phone")}
						description="+380 67 000 00 01"
						action={<Badge tone="success" label={t("settingsSection.rows.confirmed")} />}
					/>
					<SettingsRow
						title={t("settingsSection.rows.letters")}
						description={t("settingsSection.rows.lettersHint")}
						action={
							<Switch
								aria-label={t("settingsSection.rows.letters")}
								checked={letters}
								onChange={setLetters}
							/>
						}
					/>
					<SettingsRow title={t("settingsSection.rows.since")} />
				</SettingsSection>
			</ShowcasePanel>
		</div>
	);
}
