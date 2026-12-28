import { useTranslation } from "@verstat/i18n";
import {
	Button,
	FormField,
	FormSection,
	FormShell,
	Input,
	type ModalSize,
	NumberInput,
	pressable,
	Switch,
	Textarea,
	useOverlayState,
} from "@verstat/ui";
import { useEffect, useMemo, useRef, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

/* ================================
 * The sample data
 * ================================ */

interface DemoService {
	id: string;
	name: string;
	price: number;
}

/* ================================
 * The preview: a whole form, with FormSection and its grid
 * ================================ */

function FormShellPreview({ props }: { props: Record<string, unknown> }): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const form = useOverlayState();

	return (
		<div className="flex flex-col gap-3 items-center">
			<Button variant="filled" onClick={form.open}>
				{t("formShell.preview.open")}
			</Button>

			<p className="text-xs text-on-surface-variant">{t("formShell.preview.hint")}</p>

			{form.canRender && (
				<FormShell
					open={form.isActive}
					onClose={form.close}
					onExited={form.onExited}
					title={String(props.title)}
					persistent={props.persistent as boolean}
					modalSize={props.modalSize as ModalSize}
					primaryAction={
						props.hasPrimaryAction
							? {
									label: String(props.primaryLabel),
									onClick: form.close,
								}
							: undefined
					}
					secondaryAction={
						props.hasSecondaryAction
							? {
									label: String(props.secondaryLabel),
									onClick: form.close,
								}
							: undefined
					}
				>
					<div className="space-y-6">
						{/* Section 1: the personal details, in 2 columns */}
						<FormSection title={t("formShell.preview.personal.title")} columns={2}>
							<FormField label={t("formShell.preview.personal.firstName")} required>
								<Input placeholder={t("formShell.preview.personal.firstNamePlaceholder")} />
							</FormField>
							<FormField label={t("formShell.preview.personal.lastName")}>
								<Input placeholder={t("formShell.preview.personal.lastNamePlaceholder")} />
							</FormField>
							<FormField label={t("formShell.fields.phone")} required>
								<Input placeholder="+380 XX XXX XX XX" />
							</FormField>
							<FormField label={t("formShell.preview.personal.email")}>
								<Input placeholder="name@example.com" />
							</FormField>
						</FormSection>

						{/* Section 2: the additional, in 2 columns with a full-width row */}
						<FormSection
							title={t("formShell.preview.extra.title")}
							description={t("formShell.preview.extra.description")}
							columns={2}
						>
							<FormField label={t("formShell.preview.extra.vip")}>
								<Switch />
							</FormField>
							{/* An empty cell, for the balance of the grid */}
							<div />
							<FormSection.FullWidth>
								<FormField
									label={t("formShell.fields.notes")}
									helperText={t("formShell.preview.extra.notesHelper")}
								>
									<Textarea placeholder={t("formShell.preview.extra.notesPlaceholder")} />
								</FormField>
							</FormSection.FullWidth>
						</FormSection>

						{Boolean(props.persistent) && (
							<p className="text-sm text-warning font-medium">
								{t("formShell.preview.persistentHint")}
							</p>
						)}
					</div>
				</FormShell>
			)}
		</div>
	);
}

/* ================================
 * The stand
 * ================================ */

export default function FormShellStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");

	// The simple example: a new service
	const simpleForm = useOverlayState();

	// useOverlayState<TData>: editing by the data given to `open`
	const editForm = useOverlayState<DemoService>();

	// The counter of mounts, to show the lifecycle
	const [mountCount, setMountCount] = useState(0);
	const lifecycleForm = useOverlayState();

	// The services are built here, not as a constant of the module: the names depend on the language.
	const services = useMemo<DemoService[]>(
		() => [
			{ id: "1", name: t("formShell.services.fullDiagnostics"), price: 850 },
			{ id: "2", name: t("formShell.services.screenReplacement"), price: 500 },
			{ id: "3", name: t("formShell.services.batteryReplacement"), price: 350 },
			{ id: "4", name: t("formShell.services.cleaning"), price: 700 },
			{ id: "5", name: t("formShell.services.dataRecovery"), price: 250 },
		],
		[t],
	);

	// The labels of the settings are the paths of the props: `primaryAction.label` is a field of the
	// object that goes into `primaryAction`.
	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "title",
				type: "input",
				label: "title",
				defaultValue: t("formShell.sample.title"),
			},
			{
				name: "persistent",
				type: "switch",
				label: t("formShell.controls.persistent"),
				defaultValue: true,
			},
			{
				name: "hasPrimaryAction",
				type: "switch",
				label: "primaryAction",
				defaultValue: true,
			},
			{
				name: "primaryLabel",
				type: "input",
				label: "primaryAction.label",
				defaultValue: t("formShell.actions.save"),
			},
			{
				name: "hasSecondaryAction",
				type: "switch",
				label: "secondaryAction",
				defaultValue: true,
			},
			{
				name: "secondaryLabel",
				type: "input",
				label: "secondaryAction.label",
				defaultValue: t("formShell.actions.cancel"),
			},
			{
				name: "modalSize",
				type: "select",
				label: t("formShell.controls.modalSize"),
				options: ["sm", "md", "lg", "xl"],
				defaultValue: "md",
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader
				title="FormShell + useOverlayState"
				lead={t("formShell.lead")}
				component="form-shell"
			/>

			{/* The live showcase */}
			<ComponentShowcase
				title="FormShell"
				description={t("formShell.description")}
				controls={controls}
				renderPreview={(props) => <FormShellPreview props={props} />}
			/>

			{/* The gallery of examples */}
			<ShowcasePanel
				title={t("formShell.examples.title")}
				lead={t("formShell.examples.lead")}
				className="space-y-6"
			>
				<div className="flex flex-wrap gap-3">
					<Button variant="outlined" onClick={simpleForm.open}>
						{t("formShell.examples.createService")}
					</Button>
					<Button variant="outlined" onClick={() => lifecycleForm.open()}>
						{t("formShell.examples.lifecycle", { mounts: mountCount })}
					</Button>
					<NestedFormsDemo />
				</div>

				{/* The list of services, for useOverlayState<TData> */}
				<div>
					<p className="text-sm font-medium text-on-surface mb-3">
						{t("formShell.examples.editHint")}
					</p>
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
						{services.map((service) => (
							<button
								key={service.id}
								type="button"
								{...pressable("item")}
								onClick={() => editForm.open(service)}
								className="flex items-center justify-between px-4 py-3 rounded-control border border-outline-variant bg-surface-container-lowest hover:bg-surface-container hover:border-primary transition-all text-left cursor-pointer"
							>
								<span className="text-sm text-on-surface font-medium">{service.name}</span>
								<span className="text-xs text-primary font-semibold">
									{t("formShell.price", { amount: service.price })}
								</span>
							</button>
						))}
					</div>
				</div>
			</ShowcasePanel>

			{/* --- The instances of FormShell --- */}

			{/* The simple one: a new service, with FormSection and its grid */}
			{simpleForm.canRender && (
				<FormShell
					open={simpleForm.isActive}
					onClose={simpleForm.close}
					onExited={simpleForm.onExited}
					title={t("formShell.create.title")}
					primaryAction={{
						label: t("formShell.actions.create"),
						onClick: simpleForm.close,
					}}
					secondaryAction={{
						label: t("formShell.actions.cancel"),
						onClick: simpleForm.close,
					}}
				>
					<div className="space-y-6">
						<FormSection title={t("formShell.fields.main")} columns={2}>
							<FormField label={t("formShell.create.name")} required>
								<Input placeholder={t("formShell.create.namePlaceholder")} />
							</FormField>
							<FormField label={t("formShell.fields.price")} required>
								<NumberInput placeholder="850" multipleOf={0.01} min={0} />
							</FormField>
							<FormSection.FullWidth>
								<FormField
									label={t("formShell.fields.description")}
									helperText={t("formShell.create.descriptionHelper")}
								>
									<Textarea placeholder={t("formShell.create.descriptionPlaceholder")} />
								</FormField>
							</FormSection.FullWidth>
						</FormSection>

						<FormSection title={t("formShell.create.settings")} columns={2}>
							<FormField label={t("formShell.create.duration")}>
								<NumberInput placeholder="60" multipleOf={1} min={5} />
							</FormField>
							<FormField label={t("formShell.create.visible")}>
								<Switch />
							</FormField>
						</FormSection>
					</div>
				</FormShell>
			)}

			{/* Editing by the data given to `open`: useOverlayState<TData>, with FormSection */}
			{editForm.canRender && (
				<FormShell
					open={editForm.isActive}
					onClose={editForm.close}
					onExited={editForm.onExited}
					title={t("formShell.edit.title", { name: editForm.data?.name ?? "" })}
					primaryAction={{
						label: t("formShell.actions.save"),
						onClick: editForm.close,
					}}
					secondaryAction={{
						label: t("formShell.actions.cancel"),
						onClick: editForm.close,
					}}
				>
					<div className="space-y-6">
						{/* The data from useOverlayState */}
						<div className="px-3 py-2 rounded-control bg-primary/8 text-xs text-primary font-mono">
							editForm.data = {JSON.stringify(editForm.data, null, 2)}
						</div>

						<FormSection title={t("formShell.fields.main")} columns={2}>
							<FormField label={t("formShell.fields.name")} required>
								<Input defaultValue={editForm.data?.name} />
							</FormField>
							<FormField label={t("formShell.fields.price")} required>
								<NumberInput defaultValue={editForm.data?.price} multipleOf={0.01} min={0} />
							</FormField>
							<FormSection.FullWidth>
								<FormField label={t("formShell.fields.description")}>
									<Textarea placeholder={t("formShell.edit.descriptionPlaceholder")} />
								</FormField>
							</FormSection.FullWidth>
						</FormSection>
					</div>
				</FormShell>
			)}

			{/* The demo of the lifecycle: the counter of mounts */}
			{lifecycleForm.canRender && (
				<LifecycleDemo
					isActive={lifecycleForm.isActive}
					onClose={lifecycleForm.close}
					onExited={lifecycleForm.onExited}
					onMount={() => setMountCount((c) => c + 1)}
				/>
			)}
		</div>
	);
}

/* ================================
 * Nested forms: a form over a form
 * ================================ */

/**
 * Three levels of nesting: an order → a new service → a new category.
 *
 * What it shows:
 * 1. **The parent isn't unmounted.** The text typed at each level stays in place after the child form
 *    closes: exactly what the "+" in the selects is kept for, to create a value without losing what
 *    is filled in.
 * 2. **What is created goes up.** The child form gives its result to its parent: an imitation of
 *    "created from a select → the value is picked at once".
 * 3. **The nesting is seen.** On a desktop, a stack of modals of decreasing width (`xl → lg → md`); on
 *    a phone, vaul moves the parent sheet back and scales it down.
 *
 * The child `FormShell`s are declared **inside** their parents: on a phone a sheet learns of the
 * nesting from the context of its parent and switches to `Drawer.NestedRoot`.
 */
function NestedFormsDemo(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const order = useOverlayState();
	const service = useOverlayState();
	const category = useOverlayState();

	const [orderNote, setOrderNote] = useState("");
	const [serviceName, setServiceName] = useState("");
	const [categoryName, setCategoryName] = useState("");

	// What was created is kept as the name typed: `null` is not created yet, an empty string created
	// with no name. The label "untitled" is put in as it is drawn, and so is translated together with
	// the interface.
	const [pickedService, setPickedService] = useState<string | null>(null);
	const [pickedCategory, setPickedCategory] = useState<string | null>(null);

	function pickedLabel(picked: string | null): string {
		if (picked === null) return "";
		return picked || t("formShell.nested.untitled");
	}

	return (
		<>
			<Button variant="outlined" onClick={order.open}>
				{t("formShell.examples.nested")}
			</Button>

			{order.canRender && (
				<FormShell
					open={order.isActive}
					onClose={order.close}
					onExited={order.onExited}
					title={t("formShell.nested.order.title")}
					modalSize="xl"
					primaryAction={{ label: t("formShell.actions.save"), onClick: order.close }}
					secondaryAction={{ label: t("formShell.actions.cancel"), onClick: order.close }}
				>
					<div className="space-y-6">
						<p className="text-xs text-on-surface-variant">{t("formShell.nested.order.hint")}</p>

						<FormSection title={t("formShell.fields.main")} columns={2}>
							<FormField label={t("formShell.nested.order.client")} required>
								<Input defaultValue={t("formShell.nested.order.clientValue")} />
							</FormField>
							<FormField
								label={t("formShell.fields.service")}
								helperText={t("formShell.nested.createdBelow")}
							>
								<Input
									value={pickedLabel(pickedService)}
									placeholder={t("formShell.nested.notPicked")}
									readOnly
								/>
							</FormField>
							<FormSection.FullWidth>
								<FormField label={t("formShell.nested.order.comment")}>
									<Textarea
										value={orderNote}
										onChange={(e) => setOrderNote(e.target.value)}
										placeholder={t("formShell.nested.order.commentPlaceholder")}
									/>
								</FormField>
							</FormSection.FullWidth>
						</FormSection>

						<Button variant="outlined" onClick={service.open}>
							{t("formShell.nested.order.addService")}
						</Button>
					</div>

					{service.canRender && (
						<FormShell
							open={service.isActive}
							onClose={service.close}
							onExited={service.onExited}
							title={t("formShell.nested.service.title")}
							modalSize="lg"
							primaryAction={{
								label: t("formShell.actions.create"),
								onClick: () => {
									setPickedService(serviceName);
									service.close();
								},
							}}
							secondaryAction={{ label: t("formShell.actions.cancel"), onClick: service.close }}
						>
							<div className="space-y-6">
								<p className="text-xs text-on-surface-variant">
									{t("formShell.nested.service.hint")}
								</p>

								<FormSection title={t("formShell.fields.service")} columns={2}>
									<FormField label={t("formShell.fields.name")} required>
										<Input
											value={serviceName}
											onChange={(e) => setServiceName(e.target.value)}
											placeholder={t("formShell.services.fullDiagnostics")}
										/>
									</FormField>
									<FormField
										label={t("formShell.nested.service.category")}
										helperText={t("formShell.nested.createdBelow")}
									>
										<Input
											value={pickedLabel(pickedCategory)}
											placeholder={t("formShell.nested.notPicked")}
											readOnly
										/>
									</FormField>
								</FormSection>

								<Button variant="outlined" onClick={category.open}>
									{t("formShell.nested.service.addCategory")}
								</Button>
							</div>

							{category.canRender && (
								<FormShell
									open={category.isActive}
									onClose={category.close}
									onExited={category.onExited}
									title={t("formShell.nested.category.title")}
									modalSize="md"
									primaryAction={{
										label: t("formShell.actions.create"),
										onClick: () => {
											setPickedCategory(categoryName);
											category.close();
										},
									}}
									secondaryAction={{
										label: t("formShell.actions.cancel"),
										onClick: category.close,
									}}
								>
									<div className="space-y-4">
										<p className="text-xs text-on-surface-variant">
											{t("formShell.nested.category.hint")}
										</p>
										<FormField label={t("formShell.nested.category.name")} required>
											<Input
												value={categoryName}
												onChange={(e) => setCategoryName(e.target.value)}
												placeholder={t("formShell.nested.category.namePlaceholder")}
											/>
										</FormField>
									</div>
								</FormShell>
							)}
						</FormShell>
					)}
				</FormShell>
			)}
		</>
	);
}

/* ================================
 * The demo of the lifecycle: a component of its own, to follow its mount and unmount
 * ================================ */

function LifecycleDemo({
	isActive,
	onClose,
	onExited,
	onMount,
}: {
	isActive: boolean;
	onClose: () => void;
	onExited: () => void;
	onMount: () => void;
}): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const [exited, setExited] = useState(false);

	// A stable reference to onMount: an inline arrow is a new one on every render
	const onMountRef = useRef(onMount);
	onMountRef.current = onMount;

	// The counter goes up on mount
	useEffect(() => {
		onMountRef.current();
	}, []);

	return (
		<FormShell
			open={isActive}
			onClose={onClose}
			onExited={() => {
				setExited(true);
				onExited();
			}}
			title={t("formShell.lifecycle.title")}
			persistent={false}
			primaryAction={{
				label: t("formShell.actions.close"),
				onClick: onClose,
			}}
		>
			<div className="space-y-3">
				<div className="px-3 py-2 rounded-control bg-surface-container text-sm font-mono text-on-surface">
					{exited ? t("formShell.lifecycle.unmounted") : t("formShell.lifecycle.mounted")}
				</div>
				<p className="text-sm text-on-surface-variant">{t("formShell.lifecycle.body")}</p>
				<p className="text-sm text-on-surface-variant">{t("formShell.lifecycle.again")}</p>
			</div>
		</FormShell>
	);
}
