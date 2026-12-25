import { useTranslation } from "@verstat/i18n";
import {
	Alert,
	AlertDescription,
	Button,
	Card,
	CheckboxGroup,
	DurationPicker,
	FormField,
	FormSection,
	Input,
	Logo,
	PhoneInput,
	Switch,
	Textarea,
	TimePicker,
} from "@verstat/ui";
import { CircleCheck } from "@verstat/ui/icons";
import { type TimeString, toIsoDuration, toTimeString } from "@verstat/values";
import { useState } from "react";
import { alertVariant, LOOK } from "#kit-look";
import { BRAND_NAME, nameBrand } from "../configure";
import { PageHeader } from "../shell/PageHeader";

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

/** What a client sees of the workshop: its name, its phone, its hours, the words on a receipt. */
export function CompanyScreen(): React.ReactElement {
	const { t } = useTranslation("settings");
	const [name, setName] = useState(BRAND_NAME);
	const [shownName, setShownName] = useState(BRAND_NAME);
	const [phone, setPhone] = useState("+380670000001");
	const [opens, setOpens] = useState<TimeString | null>(toTimeString("09:00"));
	const [closes, setCloses] = useState<TimeString | null>(toTimeString("19:00"));
	const [visit, setVisit] = useState(
		() => toIsoDuration("PT1H30M") as ReturnType<typeof toIsoDuration> | null,
	);
	const [days, setDays] = useState<string[]>(["mon", "tue", "wed", "thu", "fri", "sat"]);
	const [reminders, setReminders] = useState<boolean | null>(true);
	const [saturday, setSaturday] = useState<boolean | null>(null);
	const [isSaving, setIsSaving] = useState(false);
	const [isSaved, setIsSaved] = useState(false);
	const isTooEarly = opens !== null && closes !== null && closes <= opens;

	function save(): void {
		setIsSaving(true);
		setTimeout(() => {
			nameBrand(name.trim() || BRAND_NAME);
			setShownName(name.trim() || BRAND_NAME);
			setIsSaving(false);
			setIsSaved(true);
		}, 700);
	}

	return (
		<div className="flex max-w-3xl flex-col gap-4">
			<PageHeader title={t("companyTitle")} summary={t("companyHint")}>
				{/* The brand isn't a state of React: a new key draws the logo anew. */}
				<Logo key={shownName} />
			</PageHeader>
			{isSaved && (
				<Alert variant={alertVariant("success")} icon={<CircleCheck className="size-4" />}>
					<AlertDescription>{t("saved")}</AlertDescription>
				</Alert>
			)}
			<Card variant={LOOK.card} padding="lg">
				<div className="flex flex-col gap-6">
					<FormSection title={t("contacts")} columns={2}>
						<Input
							label={t("companyName")}
							required
							maxLength={24}
							value={name}
							onChange={(event) => setName(event.target.value)}
							errorMessage={name.trim() ? undefined : t("missingName")}
						/>
						<PhoneInput label={t("phone")} value={phone} onChange={setPhone} />
					</FormSection>
					<FormSection title={t("hours")} columns={2}>
						<TimePicker label={t("opens")} value={opens} onChange={setOpens} />
						<TimePicker
							label={t("closes")}
							value={closes}
							onChange={setCloses}
							errorMessage={isTooEarly ? t("closesTooEarly") : undefined}
						/>
						<FormSection.FullWidth>
							<CheckboxGroup
								label={t("workdays")}
								orientation="horizontal"
								items={DAYS.map((value) => ({ value, label: t(`day.${value}`) }))}
								value={days}
								onChange={(value) => setDays(value.map(String))}
							/>
						</FormSection.FullWidth>
						<DurationPicker
							label={t("usualVisit")}
							value={visit}
							onChange={setVisit}
							helperText={t("usualVisitHint")}
						/>
					</FormSection>
					<FormSection title={t("messages")} collapsible>
						<Switch
							label={t("remind")}
							description={t("remindHint")}
							checked={reminders}
							onChange={setReminders}
						/>
						<Switch
							label={t("askEach")}
							description={t("askEachHint")}
							allowNull
							checked={saturday}
							onChange={setSaturday}
						/>
						<FormField label={t("receipt")} helperText={t("receiptHint")}>
							<Textarea minRows={2} maxLength={160} defaultValue={t("receiptText")} />
						</FormField>
					</FormSection>
				</div>
				<Card.Footer className="pt-6">
					<Button onClick={save} loading={isSaving} disabled={isTooEarly || !name.trim()}>
						{t("save")}
					</Button>
				</Card.Footer>
			</Card>
		</div>
	);
}
