import { useTranslation } from "@verstat/i18n";
import {
	Checkbox,
	DateTimePicker,
	DurationPicker,
	FormField,
	FormSection,
	FormShell,
	formatPhone,
	Input,
	NumberInput,
	PhoneInput,
	RadioGroup,
	SegmentedControl,
	Select,
	Switch,
	Textarea,
	useConfirm,
} from "@verstat/ui";
import {
	Coffee,
	CookingPot,
	Fan,
	Flame,
	Heater,
	type LucideIcon,
	Microwave,
	Refrigerator,
	Smartphone,
	UserPlus,
	UserSearch,
	Utensils,
	WashingMachine,
	Wind,
} from "@verstat/ui/icons";
import {
	type IsoDateTime,
	type IsoDuration,
	isoDurationToMs,
	toIsoDuration,
	utcToZonedParts,
} from "@verstat/values";
import { useMemo, useRef, useState } from "react";
import { TIME_ZONE } from "../data/generate";
import { useWorkshop } from "../data/store";
import { useTexts } from "../data/texts";
import type { Device, Payment } from "../data/types";
import { focusFirstError } from "../focus-first-error";
import { go, useRouteWindow } from "../route";
import { ColorDot } from "../shell/ColorDot";
import { type Urgency, UrgencyPicker } from "./UrgencyPicker";

const DEVICE_ICON: Record<Device, LucideIcon> = {
	washer: WashingMachine,
	dryer: Wind,
	oven: Flame,
	hob: CookingPot,
	fridge: Refrigerator,
	dishwasher: Utensils,
	hood: Fan,
	coffee: Coffee,
	boiler: Heater,
	microwave: Microwave,
	conditioner: Fan,
	small: Smartphone,
};
const DEVICES = Object.keys(DEVICE_ICON) as Device[];
const PAYMENTS: readonly Payment[] = ["cash", "card", "invoice"];

interface Draft {
	text: string;
	device: Device | null;
	place: "home" | "workshop";
	isNewClient: boolean;
	clientId: string | null;
	name: string;
	phone: string;
	isPhoneValid: boolean;
	address: string;
	start: IsoDateTime | null;
	duration: IsoDuration | null;
	masterId: string | null;
	urgency: Urgency;
	deposit: number | null;
	payment: Payment;
	warranty: boolean;
	message: boolean;
}

const EMPTY: Draft = {
	text: "",
	device: null,
	place: "home",
	isNewClient: false,
	clientId: null,
	name: "",
	phone: "",
	isPhoneValid: false,
	address: "",
	start: null,
	duration: toIsoDuration("PT1H30M"),
	masterId: null,
	urgency: "usual",
	deposit: null,
	payment: "card",
	warranty: false,
	message: true,
};

/** A new order, by `form=1` in the address. */
export function OrderForm(): React.ReactElement | null {
	const form = useRouteWindow("form");
	if (!form.canRender) return null;
	return <OpenForm open={form.isActive} onClose={form.close} onExited={form.onExited} />;
}

interface OpenFormProps {
	open: boolean;
	onClose: () => void;
	onExited: () => void;
}

function OpenForm({ open, onClose, onExited }: OpenFormProps): React.ReactElement {
	const { t } = useTranslation("orders");
	const { clients, masters, addOrder, addClient } = useWorkshop();
	const texts = useTexts();
	const confirm = useConfirm();
	const [draft, setDraft] = useState(EMPTY);
	const [isChecked, setIsChecked] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const fieldsRef = useRef<HTMLDivElement>(null);
	const change = (next: Partial<Draft>) => setDraft((now) => ({ ...now, ...next }));

	const devices = useMemo(
		() =>
			DEVICES.map((value) => ({ value, label: t(`device.${value}`), icon: DEVICE_ICON[value] })),
		[t],
	);
	const people = clients.map((client) => ({
		value: client.id,
		label: texts.client(client),
		caption: `${formatPhone(client.phone)} · ${texts.address(client)}`,
	}));
	const crew = masters.map((master) => ({
		value: master.id,
		label: texts.master(master),
		caption: texts.skill(master),
		icon: <ColorDot color={master.color} className="mt-1" />,
	}));

	const isMissing = {
		text: draft.text.trim() === "",
		device: draft.device === null,
		client: draft.isNewClient ? draft.name.trim() === "" : draft.clientId === null,
		phone: draft.isNewClient && !draft.isPhoneValid,
		start: draft.start === null,
		master: draft.masterId === null,
	};
	const errorOf = (field: keyof typeof isMissing) =>
		isChecked && isMissing[field] ? t(`missing.${field}`) : undefined;

	async function leave(): Promise<void> {
		const isTouched = draft.text !== "" || draft.name !== "" || draft.clientId !== null;
		const isSure =
			!isTouched ||
			(await confirm({
				title: t("leaveTitle"),
				description: t("leaveText"),
				confirmLabel: t("leave"),
				tone: "danger",
			}));
		if (isSure) onClose();
	}

	function save(): void {
		setIsChecked(true);
		if (
			Object.values(isMissing).some(Boolean) ||
			!draft.start ||
			!draft.device ||
			!draft.masterId
		) {
			focusFirstError(fieldsRef.current);
			return;
		}
		const { start, device, masterId } = draft;

		setIsSaving(true);
		// The time a server would take.
		setTimeout(() => {
			const { date, time } = utcToZonedParts(start, TIME_ZONE) ?? { date: null, time: "09:00" };
			if (!date) return;
			const [hours = 0, minutes = 0] = time.split(":").map(Number);
			const clientId = draft.isNewClient
				? addClient({
						name: draft.name.trim(),
						phone: draft.phone,
						address: draft.address.trim(),
						street: 0,
						house: 1,
						kind: "home",
						since: date,
					})
				: (draft.clientId ?? "");
			const id = addOrder({
				date,
				start,
				minute: hours * 60 + minutes,
				duration: (isoDurationToMs(draft.duration) ?? 3_600_000) / 60_000,
				fault: -1,
				text: draft.text.trim(),
				device,
				clientId,
				masterId,
				status: "new",
				works: [{ work: 0, price: 400 }],
				parts: [],
				sum: 400,
				paid: false,
				payment: draft.payment,
				warranty: draft.warranty,
			});
			setIsSaving(false);
			go("orders", { open: id });
		}, 600);
	}

	return (
		<FormShell
			open={open}
			onClose={leave}
			onExited={onExited}
			title={t("create")}
			modalSize="lg"
			primaryAction={{ label: t("save"), onClick: save, loading: isSaving }}
			secondaryAction={{ label: t("cancel"), onClick: leave, disabled: isSaving }}
		>
			<div ref={fieldsRef} className="flex flex-col gap-6">
				<FormSection title={t("section.trouble")}>
					<Textarea
						label={t("whatHappened")}
						required
						minRows={2}
						maxLength={300}
						placeholder={t("whatHappenedPlaceholder")}
						value={draft.text}
						onChange={(event) => change({ text: event.target.value })}
						errorMessage={errorOf("text")}
					/>
					<Select
						label={t("deviceLabel")}
						required
						items={devices}
						itemValue="value"
						itemLabel="label"
						itemIcon="icon"
						value={draft.device}
						onChange={(device) => change({ device })}
						placeholder={t("choose")}
						errorMessage={errorOf("device")}
					/>
					<RadioGroup
						label={t("place")}
						variant="card"
						itemDescription="description"
						items={[
							{ value: "home", label: t("placeHome"), description: t("placeHomeHint") },
							{ value: "workshop", label: t("placeWorkshop"), description: t("placeWorkshopHint") },
						]}
						value={draft.place}
						onChange={(place) => change({ place: (place as Draft["place"] | null) ?? "home" })}
					/>
				</FormSection>

				<FormSection title={t("section.client")} columns={2}>
					{draft.isNewClient ? (
						<>
							<Input
								label={t("clientName")}
								required
								clearable
								value={draft.name}
								onChange={(event) => change({ name: event.target.value })}
								errorMessage={errorOf("client")}
							/>
							<PhoneInput
								label={t("phone")}
								required
								value={draft.phone}
								onChange={(phone, { isValid }) => change({ phone, isPhoneValid: isValid })}
								errorMessage={errorOf("phone")}
							/>
							<FormSection.FullWidth>
								<Input
									label={t("address")}
									value={draft.address}
									onChange={(event) => change({ address: event.target.value })}
									helperText={t("addressHint")}
									trailingIcon={<UserSearch className="size-4" />}
								/>
							</FormSection.FullWidth>
						</>
					) : (
						<FormSection.FullWidth>
							<Select
								label={t("client")}
								required
								clearable
								items={people}
								itemValue="value"
								itemLabel="label"
								itemCaption="caption"
								value={draft.clientId}
								onChange={(clientId) => change({ clientId })}
								placeholder={t("chooseClient")}
								searchPlaceholder={t("searchClient")}
								errorMessage={errorOf("client")}
								action={{
									icon: <UserPlus className="size-4" />,
									label: t("newClient"),
									onClick: () => change({ isNewClient: true }),
								}}
							/>
						</FormSection.FullWidth>
					)}
				</FormSection>

				<FormSection title={t("section.visit")} columns={2}>
					<DateTimePicker
						label={t("visitStart")}
						required
						clearable
						value={draft.start}
						onChange={(start) => change({ start })}
						errorMessage={errorOf("start")}
					/>
					<DurationPicker
						label={t("duration")}
						value={draft.duration}
						onChange={(duration) => change({ duration })}
					/>
					<FormSection.FullWidth>
						<Select
							label={t("master")}
							required
							items={crew}
							itemValue="value"
							itemLabel="label"
							itemCaption="caption"
							itemIcon="icon"
							value={draft.masterId}
							onChange={(masterId) => change({ masterId })}
							placeholder={t("choose")}
							errorMessage={errorOf("master")}
						/>
					</FormSection.FullWidth>
					<FormSection.FullWidth>
						<FormField label={t("urgencyLabel")} helperText={t("urgencyHint")}>
							<UrgencyPicker value={draft.urgency} onChange={(urgency) => change({ urgency })} />
						</FormField>
					</FormSection.FullWidth>
				</FormSection>

				<FormSection title={t("section.money")} collapsible defaultOpen={false} columns={2}>
					<NumberInput
						label={t("deposit")}
						multipleOf={1}
						min={0}
						step={100}
						suffixText="₴"
						value={draft.deposit}
						onChange={(deposit) => change({ deposit })}
					/>
					<SegmentedControl
						label={t("paymentLabel")}
						fullWidthItems
						items={PAYMENTS.map((value) => ({ value, label: t(`payBy.${value}`) }))}
						value={draft.payment}
						onChange={(payment) => change({ payment })}
					/>
					<FormSection.FullWidth>
						<Switch
							variant="card"
							label={t("filter.warranty")}
							description={t("warrantyHint")}
							checked={draft.warranty}
							onChange={(warranty) => change({ warranty: warranty === true })}
						/>
					</FormSection.FullWidth>
				</FormSection>

				<Checkbox
					label={t("sendMessage")}
					description={t("sendMessageHint")}
					checked={draft.message}
					onChange={(event) => change({ message: event.target.checked })}
				/>
			</div>
		</FormShell>
	);
}
