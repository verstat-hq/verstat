import { useTranslation } from "@verstat/i18n";
import { Button, CalendarGrid, Count, cn, IconButton, useLayoutMode } from "@verstat/ui";
import { ChevronLeft, ChevronRight, Plus } from "@verstat/ui/icons";
import { addDaysToPlainDate, type PlainDate, toPlainDate } from "@verstat/values";
import { useMemo } from "react";
import { useDayName } from "../data/days";
import { useRecords } from "../data/records";
import { useWorkshop } from "../data/store";
import { LOOK } from "../look";
import { MoveDialog } from "../orders/MoveDialog";
import { OrderForm } from "../orders/OrderForm";
import { OrderPreview } from "../orders/OrderPreview";
import { patchParams, useRoute } from "../route";
import { PageHeader } from "../shell/PageHeader";
import { DayVisits } from "./DayVisits";
import { MastersCard } from "./MastersCard";

/** A cell of the grid is a date of the device's clock; a plain date has no clock at all. */
const toCell = (date: PlainDate) => {
	const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
	return new Date(year, month - 1, day);
};
const fromCell = (date: Date) =>
	toPlainDate(
		[date.getFullYear(), date.getMonth() + 1, date.getDate()]
			.map((part) => String(part).padStart(2, "0"))
			.join("-"),
	);

export function CalendarScreen(): React.ReactElement {
	const { t } = useTranslation("calendar");
	const { orders, today } = useWorkshop();
	const dayName = useDayName();
	const isPhone = useLayoutMode() === "mobile";
	const asked = useRoute().params.get("day");
	const day = asked ? toPlainDate(asked) : today;
	const records = useRecords(`day ${day}`, 0.5);
	const show = (date: PlainDate) => patchParams({ day: date === today ? null : date });

	const visits = useMemo(
		() =>
			orders
				.filter((order) => order.date === day && order.status !== "off")
				.sort((a, b) => a.minute - b.minute),
		[orders, day],
	);
	const busy = useMemo(() => [...new Set(orders.map((order) => order.date))].map(toCell), [orders]);

	return (
		<div className="flex flex-col gap-4">
			<PageHeader title={t("title")} summary={t("hint")}>
				<Button
					icon={<Plus className="size-4" />}
					variant={isPhone ? "tonal" : "filled"}
					onClick={() => patchParams({ form: "1" })}
				>
					{t("create")}
				</Button>
			</PageHeader>
			<div className="flex flex-col items-start gap-4 lg:flex-row">
				<div
					className={cn(
						"flex w-full flex-col gap-4 lg:w-[19rem] lg:shrink-0",
						isPhone && "contents",
					)}
				>
					<div className={cn(LOOK.panel, "flex w-full justify-center p-4 lg:p-3")}>
						<CalendarGrid
							mode="single"
							required
							selected={toCell(day)}
							onSelect={(date: Date | undefined) => date && show(fromCell(date))}
							showTodayButton
							modifiers={{ busy }}
							modifiersClassNames={{ busy: "has-visits" }}
						/>
					</div>
					<div className={cn("w-full", isPhone && "order-last")}>
						<MastersCard />
					</div>
				</div>
				<section className={cn(LOOK.panel, "w-full min-w-0 flex-1 p-4")}>
					<div className="mb-3 flex items-center gap-1">
						<h2 className={cn("min-w-0 flex-1 truncate", LOOK.blockTitle)}>
							{dayName(day)}
							{records.hasRows && visits.length > 0 && (
								<Count value={visits.length} className="ml-1" />
							)}
						</h2>
						<IconButton
							size="sm"
							icon={ChevronLeft}
							label={t("previousDay")}
							onClick={() => show(addDaysToPlainDate(day, -1))}
						/>
						<IconButton
							size="sm"
							icon={ChevronRight}
							label={t("nextDay")}
							onClick={() => show(addDaysToPlainDate(day, 1))}
						/>
					</div>
					<DayVisits key={day} day={day} visits={visits} />
				</section>
			</div>
			<OrderPreview />
			<MoveDialog />
			<OrderForm />
		</div>
	);
}
