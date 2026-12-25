import { useTranslation } from "@verstat/i18n";
import {
	BottomSheet,
	Button,
	CheckboxGroup,
	DateTimeRangePicker,
	FormField,
	PreviewSection,
	RadioGroup,
	RangeSlider,
	SideDrawer,
	Switch,
	useLayoutMode,
} from "@verstat/ui";
import { useMemo, useState } from "react";
import { useWorkshop } from "../data/store";
import { useTexts } from "../data/texts";
import { patchParams, useRouteWindow } from "../route";
import { type Filters, matches, NO_FILTERS, writeFilters } from "./filters";

const PAYMENTS = ["any", "paid", "unpaid"] as const;

/** The filters of the list: beside it on a wide screen, a sheet on a phone. */
export function FiltersPanel({ filters }: { filters: Filters }): React.ReactElement | null {
	const panel = useRouteWindow("filters");
	if (!panel.canRender) return null;
	return (
		<OpenPanel
			filters={filters}
			open={panel.isActive}
			onClose={panel.close}
			onExited={panel.onExited}
		/>
	);
}

interface OpenPanelProps {
	filters: Filters;
	open: boolean;
	onClose: () => void;
	onExited: () => void;
}

function OpenPanel({ filters, open, onClose, onExited }: OpenPanelProps): React.ReactElement {
	const { t } = useTranslation("orders");
	const { orders, masters, today } = useWorkshop();
	const texts = useTexts();
	const isPhone = useLayoutMode() === "mobile";
	// A draft: the list behind changes when it is asked for, not at every tick of a slider.
	const [draft, setDraft] = useState(filters);
	const change = (next: Partial<Filters>) => setDraft((now) => ({ ...now, ...next }));

	const found = useMemo(
		() => orders.filter((order) => matches(order, { ...draft, query: "" }, today, "")).length,
		[orders, draft, today],
	);
	const sums = useMemo(() => orders.map((order) => order.sum), [orders]);
	const people = masters.map((item) => ({
		value: item.id,
		label: texts.master(item),
		count: orders.filter((order) => order.masterId === item.id).length,
	}));

	const apply = () => patchParams({ ...writeFilters(draft), filters: null });
	const reset = () => change(NO_FILTERS);

	const body = (
		<div className="flex flex-col gap-6">
			<DateTimeRangePicker
				label={t("filter.period")}
				periods
				clearable
				value={draft.period}
				onChange={(period) => change({ period })}
			/>
			<PreviewSection title={t("filter.sum")}>
				<RangeSlider
					aria-label={t("filter.sum")}
					min={0}
					max={7000}
					step={100}
					value={draft.sum}
					onChange={(sum) => change({ sum })}
					distribution={sums}
					formatValue={texts.sum}
					presets={[
						{ label: t("cheap"), value: [null, 1000] },
						{ label: t("medium"), value: [1000, 2500] },
						{ label: t("expensive"), value: [2500, null] },
					]}
				/>
			</PreviewSection>
			<CheckboxGroup
				label={t("filter.masters")}
				items={people}
				itemCount="count"
				value={draft.masters}
				onChange={(value) => change({ masters: value.map(String) })}
			/>
			<FormField label={t("filter.payment")}>
				<RadioGroup
					items={PAYMENTS.map((value) => ({ value, label: t(`payment.${value}`) }))}
					value={draft.payment}
					onChange={(value) => change({ payment: (value as Filters["payment"] | null) ?? "any" })}
				/>
			</FormField>
			<Switch
				label={t("filter.warranty")}
				description={t("warrantyHint")}
				checked={draft.warranty}
				onChange={(value) => change({ warranty: value === true })}
			/>
		</div>
	);
	const actions = (
		<div className="flex w-full gap-2">
			<Button variant="outlined" onClick={reset}>
				{t("reset")}
			</Button>
			<Button className="flex-1" onClick={apply}>
				{t("showOrders", { count: found })}
			</Button>
		</div>
	);

	return isPhone ? (
		<BottomSheet
			open={open}
			onClose={onClose}
			onExited={onExited}
			title={t("filters")}
			actions={actions}
		>
			{body}
		</BottomSheet>
	) : (
		<SideDrawer
			open={open}
			onClose={onClose}
			onExited={onExited}
			title={t("filters")}
			footer={actions}
		>
			{body}
		</SideDrawer>
	);
}
