import { useTranslation } from "@verstat/i18n";
import { Select, type SelectValue } from "@verstat/ui";
import { Plus } from "@verstat/ui/icons";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

/**
 * A type of a device in the list of the showcase.
 *
 * `type`, not `interface`: the selectors of the kit require an index signature of an item
 * (`T extends Record<string, unknown>`), and an interface doesn't give one.
 */
type DeviceTypeItem = { id: string; name: string; count: number };

/** The current selected value. */
function ValueDisplay({
	value,
}: {
	value: SelectValue | SelectValue[] | null | undefined;
}): React.ReactElement {
	const isEmpty =
		value === undefined || value === null || (Array.isArray(value) && value.length === 0);

	return (
		<div className="px-3 py-2 rounded-control bg-surface-container text-xs font-mono text-on-surface-variant">
			<span className="text-on-surface-variant/60 mr-1.5">value:</span>
			<span className={isEmpty ? "text-on-surface-variant/40 italic" : "text-primary font-bold"}>
				{value === null ? "null" : isEmpty ? "undefined" : JSON.stringify(value)}
			</span>
		</div>
	);
}

/** The preview of the showcase: the value lives here, and a copy goes up, for the block of the value. */
function SelectPreview({
	props,
	items,
	onValueChange,
}: {
	props: Record<string, unknown>;
	items: DeviceTypeItem[];
	onValueChange: (val: SelectValue | SelectValue[] | null) => void;
}): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const [value, setValue] = useState<SelectValue | SelectValue[] | null>(null);

	const handleChange = (v: SelectValue | SelectValue[] | null): void => {
		setValue(v);
		onValueChange(v);
	};

	return (
		<div className="w-full max-w-xs">
			<Select
				items={items}
				itemValue="id"
				itemLabel="name"
				itemCount={props.showCount ? "count" : undefined}
				value={value}
				onChange={handleChange}
				variant={props.variant as "outlined" | "filled"}
				size={props.size as "sm" | "md" | "lg"}
				required={props.required as boolean}
				disabled={props.disabled as boolean}
				fullWidth={props.fullWidth as boolean}
				label={String(props.label)}
				placeholder={String(props.placeholder)}
				helperText={props.helperText ? String(props.helperText) : undefined}
				errorMessage={props.errorMessage ? String(props.errorMessage) : undefined}
				loading={props.loading as boolean}
				clearable={props.clearable as boolean}
				action={
					props.action
						? {
								icon: <Plus size={16} />,
								label: t("select.sample.action"),
								onClick: () => console.info("[Select] activator action"),
							}
						: undefined
				}
			/>
		</div>
	);
}

export default function SelectStand(): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const [showcaseVal, setShowcaseVal] = useState<SelectValue | SelectValue[] | null>(null);
	const [single, setSingle] = useState<SelectValue | null>(null);
	const [multi, setMulti] = useState<SelectValue[]>([]);
	const [errorVal, setErrorVal] = useState<SelectValue | null>(null);
	const [filledVal, setFilledVal] = useState<SelectValue | null>(null);
	const [captionVal, setCaptionVal] = useState<SelectValue | null>(null);
	const [actionVal, setActionVal] = useState<SelectValue | null>(null);
	const [hugeVal, setHugeVal] = useState<SelectValue | null>(null);

	const deviceTypes = useMemo<DeviceTypeItem[]>(
		() => [
			{ id: "1", name: t("select.deviceTypes.laptop"), count: 1284 },
			{ id: "2", name: t("select.deviceTypes.smartphone"), count: 317 },
			{ id: "3", name: t("select.deviceTypes.tablet"), count: 96 },
			{ id: "4", name: t("select.deviceTypes.monitor"), count: 58 },
			{ id: "5", name: t("select.deviceTypes.printer"), count: 42 },
			{ id: "6", name: t("select.deviceTypes.gameConsole"), count: 17 },
			{ id: "7", name: t("select.deviceTypes.smartwatch"), count: 3 },
			{ id: "8", name: t("select.deviceTypes.eReader"), count: 0 },
		],
		[t],
	);

	const services = useMemo(
		() => [
			{ id: "diagnostics", title: t("select.services.diagnostics"), price: 500 },
			{ id: "screen-replacement", title: t("select.services.screenReplacement"), price: 300 },
			{ id: "battery-replacement", title: t("select.services.batteryReplacement"), price: 150 },
			{ id: "cleaning", title: t("select.services.cleaning"), price: 200 },
			{ id: "software-setup", title: t("select.services.softwareSetup"), price: 100 },
		],
		[t],
	);

	// Two lines of an item: a caption under the main text.
	const clients = useMemo(
		() => [
			{ id: "c1", name: t("select.clients.kovalchuk"), phone: "+380671234567" },
			{ id: "c2", name: t("select.clients.melnyk"), phone: "+380509876543" },
			{ id: "c3", name: t("select.clients.shevchenko"), phone: "+380631112233" },
			{ id: "c4", name: t("select.clients.bondarenko"), phone: "+380674445566" },
		],
		[t],
	);

	// A check of the virtualization: only the visible rows live in the DOM.
	const hugeList = useMemo(
		() =>
			Array.from({ length: 10_000 }, (_, i) => ({
				id: String(i + 1),
				name: t("select.hugeItem.name", { number: i + 1 }),
				caption: t("select.hugeItem.caption", { number: i + 1 }),
			})),
		[t],
	);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("select.sample.label"),
			},
			{
				name: "placeholder",
				type: "input",
				label: "placeholder",
				defaultValue: t("select.placeholder.deviceType"),
			},
			{
				name: "helperText",
				type: "input",
				label: "helperText",
				defaultValue: t("select.sample.helperText"),
			},
			{
				name: "errorMessage",
				type: "input",
				label: "errorMessage",
				defaultValue: "",
			},
			{
				name: "clearable",
				type: "switch",
				label: t("select.controls.clearable"),
				defaultValue: false,
			},
			{
				name: "variant",
				type: "select",
				label: "variant",
				options: ["outlined", "filled"],
				defaultValue: "outlined",
			},
			{
				name: "size",
				type: "select",
				label: "size",
				options: ["sm", "md", "lg"],
				defaultValue: "md",
			},
			{
				name: "required",
				type: "switch",
				label: "required",
				defaultValue: false,
			},
			{
				name: "disabled",
				type: "switch",
				label: "disabled",
				defaultValue: false,
			},
			{
				name: "loading",
				type: "switch",
				label: "loading",
				defaultValue: false,
			},
			{
				name: "action",
				type: "switch",
				label: t("select.controls.action"),
				defaultValue: false,
			},
			{
				name: "showCount",
				type: "switch",
				label: t("select.controls.showCount"),
				defaultValue: false,
			},
			{
				name: "fullWidth",
				type: "switch",
				label: "fullWidth",
				defaultValue: true,
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="Select" lead={t("select.lead")} component="select" />

			<ComponentShowcase
				title="Select"
				description={t("select.description")}
				controls={controls}
				renderPreview={(props) => (
					<SelectPreview props={props} items={deviceTypes} onValueChange={setShowcaseVal} />
				)}
				renderValue={() => ({
					value: showcaseVal,
					selectedItem: Array.isArray(showcaseVal)
						? deviceTypes.filter((d) => showcaseVal.includes(d.id)).map((d) => d.name)
						: (deviceTypes.find((d) => d.id === showcaseVal)?.name ?? null),
				})}
			/>

			<ShowcasePanel
				title={t("select.examples.title")}
				lead={t("select.examples.lead")}
				className="grid grid-cols-1 sm:grid-cols-2 gap-6"
			>
				<div className="space-y-2">
					<Select
						items={deviceTypes}
						itemValue="id"
						itemLabel="name"
						value={single}
						onChange={(v) => setSingle(v as SelectValue | null)}
						label={t("select.examples.single")}
						placeholder={t("select.placeholder.deviceType")}
						fullWidth
					/>
					<ValueDisplay value={single} />
				</div>

				<div className="space-y-2">
					<Select
						items={services}
						itemValue="id"
						itemLabel="title"
						value={multi}
						multiple
						onChange={(v) => setMulti(v as SelectValue[])}
						label={t("select.examples.multiple")}
						placeholder={t("select.placeholder.services")}
						fullWidth
					/>
					<ValueDisplay value={multi} />
				</div>

				<div className="space-y-2">
					<Select
						items={deviceTypes}
						itemValue="id"
						itemLabel="name"
						value={errorVal}
						onChange={(v) => setErrorVal(v as SelectValue | null)}
						label={t("select.examples.withError")}
						placeholder={t("select.placeholder.deviceType")}
						errorMessage={t("select.error.required")}
						fullWidth
					/>
					<ValueDisplay value={errorVal} />
				</div>

				<Select
					items={deviceTypes}
					itemValue="id"
					itemLabel="name"
					value={null}
					label={t("select.examples.errorList")}
					placeholder={t("select.placeholder.deviceType")}
					errorMessage={[t("select.error.required"), t("select.error.minItems")]}
					fullWidth
				/>

				<div className="space-y-2">
					<Select
						items={services}
						itemValue="id"
						itemLabel="title"
						value={filledVal}
						onChange={(v) => setFilledVal(v as SelectValue | null)}
						variant="filled"
						label={t("select.examples.filled")}
						placeholder={t("select.placeholder.service")}
						fullWidth
					/>
					<ValueDisplay value={filledVal} />
				</div>

				<div className="space-y-2">
					<Select
						items={clients}
						itemValue="id"
						itemLabel="name"
						itemCaption="phone"
						value={captionVal}
						onChange={(v) => setCaptionVal(v as SelectValue | null)}
						label={t("select.examples.caption")}
						placeholder={t("select.placeholder.client")}
						fullWidth
					/>
					<ValueDisplay value={captionVal} />
				</div>

				<Select
					items={[]}
					itemValue="id"
					itemLabel="name"
					value={null}
					loading
					label={t("select.examples.loading")}
					placeholder={t("select.placeholder.deviceType")}
					helperText={t("select.examples.loadingHint")}
					fullWidth
				/>

				<Select
					items={[]}
					itemValue="id"
					itemLabel="name"
					value={null}
					label={t("select.examples.empty")}
					placeholder={t("select.placeholder.deviceType")}
					helperText={t("select.examples.emptyHint")}
					fullWidth
				/>

				<div className="space-y-2">
					<Select
						items={services}
						itemValue="id"
						itemLabel="title"
						value={actionVal}
						onChange={(v) => setActionVal(v as SelectValue | null)}
						label={t("select.examples.action")}
						placeholder={t("select.placeholder.service")}
						action={{
							icon: <Plus size={16} />,
							label: t("select.examples.actionLabel"),
							onClick: () =>
								console.info("[Select] the component does not know what this action is"),
						}}
						fullWidth
					/>
					<ValueDisplay value={actionVal} />
				</div>

				<div className="space-y-2">
					<Select
						items={hugeList}
						itemValue="id"
						itemLabel="name"
						itemCaption="caption"
						value={hugeVal}
						onChange={(v) => setHugeVal(v as SelectValue | null)}
						label={t("select.examples.virtualized")}
						placeholder={t("select.placeholder.item")}
						helperText={t("select.examples.virtualizedHint")}
						fullWidth
					/>
					<ValueDisplay value={hugeVal} />
				</div>
			</ShowcasePanel>
		</div>
	);
}
