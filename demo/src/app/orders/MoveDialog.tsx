import { useTranslation } from "@verstat/i18n";
import {
	DatePicker,
	DialogShell,
	DurationPicker,
	TimePicker,
	useDateFormatter,
	useToast,
} from "@verstat/ui";
import {
	isoDurationToMs,
	msToIsoDuration,
	type PlainDate,
	type TimeString,
	zonedWallTimeToUtc,
} from "@verstat/values";
import { useState } from "react";
import { TIME_ZONE, timeOf } from "../data/generate";
import { useWorkshop } from "../data/store";
import { useTexts } from "../data/texts";
import type { Order } from "../data/types";
import { LOOK } from "../look";
import { useRouteWindow } from "../route";

/** Another day, time or length for a visit, by `move=<number>` in the address. */
export function MoveDialog(): React.ReactElement | null {
	const dialog = useRouteWindow("move");
	const { orders } = useWorkshop();
	const order = orders.find((item) => item.id === dialog.data);
	if (!dialog.canRender || !order) return null;
	return (
		<OpenDialog
			key={order.id}
			order={order}
			open={dialog.isActive}
			onClose={dialog.close}
			onExited={dialog.onExited}
		/>
	);
}

interface OpenDialogProps {
	order: Order;
	open: boolean;
	onClose: () => void;
	onExited: () => void;
}

function OpenDialog({ order, open, onClose, onExited }: OpenDialogProps): React.ReactElement {
	const { t } = useTranslation("orders");
	const { changeOrder, today } = useWorkshop();
	const texts = useTexts();
	const toast = useToast();
	const { formatDateTime } = useDateFormatter();
	const [date, setDate] = useState<PlainDate | null>(order.date);
	const [time, setTime] = useState<TimeString | null>(timeOf(order.minute));
	const [duration, setDuration] = useState(msToIsoDuration(order.duration * 60_000));

	function save(): void {
		if (!date || !time) return;
		const [hours = 0, minutes = 0] = time.split(":").map(Number);
		const start = zonedWallTimeToUtc(date, time, TIME_ZONE);
		changeOrder(order.id, {
			date,
			minute: hours * 60 + minutes,
			start,
			duration: (isoDurationToMs(duration) ?? 3_600_000) / 60_000,
		});
		onClose();
		toast({
			text: t("moved", { when: formatDateTime(start) }),
			action: { label: t("undo"), onSelect: () => changeOrder(order.id, order) },
		});
	}

	return (
		<DialogShell
			open={open}
			onClose={onClose}
			onExited={onExited}
			title={t("moveTitle")}
			modalSize="sm"
			primaryAction={{ label: t("move"), onClick: save, disabled: !date || !time }}
			secondaryAction={{ label: t("cancel"), onClick: onClose }}
		>
			<div className="flex flex-col gap-4">
				<p className={LOOK.body}>{texts.order(order)}</p>
				<DatePicker label={t("day")} required minDate={today} value={date} onChange={setDate} />
				<div className="grid grid-cols-2 gap-3">
					<TimePicker label={t("time")} required value={time} onChange={setTime} />
					<DurationPicker label={t("duration")} value={duration} onChange={setDuration} />
				</div>
			</div>
		</DialogShell>
	);
}
