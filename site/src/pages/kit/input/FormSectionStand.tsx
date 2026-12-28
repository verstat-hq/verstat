import { useTranslation } from "@verstat/i18n";
import {
	Button,
	FormField,
	FormSection,
	FormShell,
	Input,
	NumberInput,
	Switch,
	Textarea,
	useOverlayState,
} from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

/** Samples of the format: they don't depend on the language. */
const PHONE_PLACEHOLDER = "+380 XX XXX XX XX";
const EMAIL_PLACEHOLDER = "name@example.com";

/**
 * The price of the service in its form. `NumberInput` is controlled only: it has no
 * `defaultValue`, so the field keeps its value here, starting from the data the form opened with.
 */
function PriceField({ initial }: { initial: number | undefined }): React.ReactElement {
	const [price, setPrice] = useState<number | null>(initial ?? null);

	return <NumberInput value={price} onChange={setPrice} multipleOf={0.01} min={0} />;
}

function FormSectionPreview({ props }: { props: Record<string, unknown> }): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const columns = Number(props.columns) as 1 | 2;
	const title = String(props.title || "");
	const description = String(props.description || "");
	const showFullWidth = Boolean(props.showFullWidth);

	return (
		<div className="w-full max-w-lg">
			<FormSection
				title={title || undefined}
				description={description || undefined}
				columns={columns}
				collapsible={Boolean(props.collapsible)}
				defaultOpen={Boolean(props.defaultOpen)}
			>
				<FormField label={t("formSection.fields.phone")}>
					<Input placeholder={PHONE_PLACEHOLDER} />
				</FormField>
				<FormField label={t("formSection.fields.email")}>
					<Input placeholder={EMAIL_PLACEHOLDER} />
				</FormField>
				{showFullWidth && (
					<FormSection.FullWidth>
						<FormField
							label={t("formSection.fields.address")}
							helperText={t("formSection.fields.addressHelper")}
						>
							<Input placeholder={t("formSection.fields.addressPlaceholder")} />
						</FormField>
					</FormSection.FullWidth>
				)}
			</FormSection>
		</div>
	);
}

export default function FormSectionStand(): React.ReactElement {
	const { t } = useTranslation("kitInput");

	// FormShell + useOverlayState + FormSection: an example of a form that creates a client.
	const createClientForm = useOverlayState();

	// FormShell + useOverlayState<TData>: an example of a form that edits a service.
	const editServiceForm = useOverlayState<{ id: string; name: string; price: number }>();

	// The state of the fields of the demo.
	const [clientName, setClientName] = useState("");
	const [clientSurname, setClientSurname] = useState("");
	const [clientPhone, setClientPhone] = useState("");
	const [clientEmail, setClientEmail] = useState("");
	const [clientNotes, setClientNotes] = useState("");
	const [isVip, setIsVip] = useState(false);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "title",
				type: "input",
				label: "title",
				defaultValue: t("formSection.sample.title"),
			},
			{
				name: "description",
				type: "input",
				label: "description",
				defaultValue: "",
			},
			{
				name: "columns",
				type: "select",
				label: "columns",
				options: ["1", "2"],
				defaultValue: "2",
			},
			{
				name: "showFullWidth",
				type: "switch",
				label: t("formSection.controls.showFullWidth"),
				defaultValue: true,
			},
			{
				name: "collapsible",
				type: "switch",
				label: "collapsible",
				defaultValue: false,
			},
			{
				name: "defaultOpen",
				type: "switch",
				label: "defaultOpen",
				defaultValue: false,
			},
		],
		[t],
	);

	function resetClientForm(): void {
		setClientName("");
		setClientSurname("");
		setClientPhone("");
		setClientEmail("");
		setClientNotes("");
		setIsVip(false);
	}

	return (
		<div className="space-y-8">
			<StandHeader title="FormSection" lead={t("formSection.lead")} component="form-section" />

			<ComponentShowcase
				title="FormSection"
				description={t("formSection.description")}
				controls={controls}
				renderPreview={(props) => <FormSectionPreview props={props} />}
			/>

			<ShowcasePanel
				title={t("formSection.examples.title")}
				lead={t("formSection.examples.lead")}
				className="flex flex-wrap gap-3"
			>
				<Button variant="filled" onClick={createClientForm.open}>
					{t("formSection.examples.createClient")}
				</Button>
				<Button
					variant="outlined"
					onClick={() =>
						editServiceForm.open({
							id: "srv-1",
							name: t("formSection.examples.serviceName"),
							price: 850,
						})
					}
				>
					{t("formSection.examples.editService")}
				</Button>
			</ShowcasePanel>

			{/* FormShell: creating a client. */}
			{createClientForm.canRender && (
				<FormShell
					open={createClientForm.isActive}
					onClose={createClientForm.close}
					onExited={() => {
						createClientForm.onExited();
						resetClientForm();
					}}
					title={t("formSection.client.title")}
					primaryAction={{
						label: t("formSection.client.create"),
						onClick: createClientForm.close,
					}}
					secondaryAction={{
						label: t("formSection.cancel"),
						onClick: createClientForm.close,
					}}
				>
					<div className="space-y-6">
						{/* Section 1: the main information, in 2 columns. */}
						<FormSection title={t("formSection.client.main")} columns={2}>
							<FormField label={t("formSection.client.firstName")} required>
								<Input
									placeholder={t("formSection.client.firstNamePlaceholder")}
									value={clientName}
									onChange={(e) => setClientName(e.target.value)}
								/>
							</FormField>
							<FormField label={t("formSection.client.lastName")}>
								<Input
									placeholder={t("formSection.client.lastNamePlaceholder")}
									value={clientSurname}
									onChange={(e) => setClientSurname(e.target.value)}
								/>
							</FormField>
							<FormField label={t("formSection.fields.phone")} required>
								<Input
									placeholder={PHONE_PLACEHOLDER}
									value={clientPhone}
									onChange={(e) => setClientPhone(e.target.value)}
								/>
							</FormField>
							<FormField label={t("formSection.fields.email")}>
								<Input
									placeholder={EMAIL_PLACEHOLDER}
									value={clientEmail}
									onChange={(e) => setClientEmail(e.target.value)}
								/>
							</FormField>
						</FormSection>

						{/* Section 2: more, in 2 columns and a field across the full width. */}
						<FormSection
							title={t("formSection.client.extra")}
							description={t("formSection.client.extraDescription")}
							columns={2}
						>
							<FormField label={t("formSection.client.vip")}>
								<Switch checked={isVip} onChange={(val) => setIsVip(val ?? false)} />
							</FormField>
							<div /> {/* An empty cell, for the balance. */}
							<FormSection.FullWidth>
								<FormField
									label={t("formSection.client.notes")}
									helperText={t("formSection.client.notesHelper")}
								>
									<Textarea
										placeholder={t("formSection.client.notesPlaceholder")}
										value={clientNotes}
										onChange={(e) => setClientNotes(e.target.value)}
									/>
								</FormField>
							</FormSection.FullWidth>
						</FormSection>
					</div>
				</FormShell>
			)}

			{/* FormShell: editing a service. */}
			{editServiceForm.canRender && (
				<FormShell
					open={editServiceForm.isActive}
					onClose={editServiceForm.close}
					onExited={editServiceForm.onExited}
					title={t("formSection.service.title", { name: editServiceForm.data?.name ?? "" })}
					primaryAction={{
						label: t("formSection.service.save"),
						onClick: editServiceForm.close,
					}}
					secondaryAction={{
						label: t("formSection.cancel"),
						onClick: editServiceForm.close,
					}}
				>
					<div className="space-y-6">
						{/* The data from useOverlayState. */}
						<div className="px-3 py-2 rounded-control bg-primary/8 text-xs text-primary font-mono">
							editServiceForm.data = {JSON.stringify(editServiceForm.data, null, 2)}
						</div>

						{/* Section 1: the basics. */}
						<FormSection title={t("formSection.service.main")} columns={2}>
							<FormField label={t("formSection.service.name")} required>
								<Input defaultValue={editServiceForm.data?.name} />
							</FormField>
							<FormField label={t("formSection.service.price")} required>
								<PriceField initial={editServiceForm.data?.price} />
							</FormField>
						</FormSection>

						{/* Section 2: the description, across the full width. */}
						<FormSection title={t("formSection.service.details")}>
							<FormField label={t("formSection.service.description")}>
								<Textarea placeholder={t("formSection.service.descriptionPlaceholder")} />
							</FormField>
							<FormField label={t("formSection.service.technicianNotes")}>
								<Textarea placeholder={t("formSection.service.technicianNotesPlaceholder")} />
							</FormField>
						</FormSection>
					</div>
				</FormShell>
			)}
		</div>
	);
}
