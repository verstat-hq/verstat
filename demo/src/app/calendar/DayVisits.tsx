import { useTranslation } from "@verstat/i18n";
import {
	Button,
	Card,
	cn,
	IconButton,
	pressable,
	useDragOrder,
	useHasPointerFine,
} from "@verstat/ui";
import { CalendarClock, CalendarPlus, GripVertical } from "@verstat/ui/icons";
import { zonedWallTimeToUtc } from "@verstat/values";
import { LOOK } from "#kit-look";
import { TIME_ZONE, timeOf } from "../data/generate";
import { StatusBadge } from "../data/StatusBadge";
import { useWorkshop } from "../data/store";
import { useTexts } from "../data/texts";
import type { Order } from "../data/types";
import { patchParams } from "../route";

/** The visits of a day in the order of the road; dragged, they change their hours. */
export function DayVisits({ visits }: { visits: Order[] }): React.ReactElement {
	const { t } = useTranslation("calendar");
	const { client, master, changeOrder } = useWorkshop();
	const texts = useTexts();
	const hasMouse = useHasPointerFine();

	/** The hours of the day stay, and go to the visits in their new order. */
	function reorder(ids: string[]): void {
		const hours = visits.map((visit) => visit.minute);
		for (const [index, id] of ids.entries()) {
			const visit = visits.find((item) => item.id === id);
			const minute = hours[index];
			if (!visit || minute === undefined || visit.minute === minute) continue;
			changeOrder(id, {
				minute,
				start: zonedWallTimeToUtc(visit.date, timeOf(minute), TIME_ZONE),
			});
		}
	}
	const drag = useDragOrder(visits, reorder);

	if (visits.length === 0)
		return (
			<div className="flex flex-col items-center gap-3 py-12">
				<CalendarPlus aria-hidden="true" className="size-8 text-on-surface-variant" />
				<p className={LOOK.body}>{t("freeDay")}</p>
				<Button variant="tonal" onClick={() => patchParams({ form: "1" })}>
					{t("create")}
				</Button>
			</div>
		);

	return (
		<>
			<ul className="flex flex-col gap-2">
				{drag.items.map((visit) => {
					const color = master(visit.masterId)?.color;
					const isDragged = drag.draggingId === visit.id;
					return (
						<li key={visit.id} ref={drag.rowRef(visit.id)}>
							<Card
								variant={isDragged ? "elevated" : "outlined"}
								padding="none"
								className="flex items-stretch"
							>
								<span
									aria-hidden="true"
									className="w-1.5 shrink-0"
									style={{ backgroundColor: color }}
								/>
								<button
									type="button"
									{...pressable("item")}
									{...drag.handleProps(visit.id)}
									aria-label={t("moveVisit", { name: texts.order(visit) })}
									className="flex w-10 shrink-0 cursor-grab items-center justify-center text-on-surface-variant active:cursor-grabbing"
								>
									<GripVertical aria-hidden="true" className="size-4" />
								</button>
								<button
									type="button"
									{...pressable("cell")}
									onClick={() => patchParams({ open: visit.id })}
									className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-2.5 pr-2 text-left"
								>
									<span className={cn("w-11 shrink-0 font-semibold", LOOK.body)}>
										{timeOf(visit.minute)}
									</span>
									<span className="min-w-0 flex-1">
										<span className={cn("block truncate font-semibold", LOOK.body)}>
											{texts.order(visit)}
										</span>
										<span className={cn("block truncate", LOOK.caption)}>
											{texts.client(client(visit.clientId))} ·{" "}
											{texts.master(master(visit.masterId))}
										</span>
									</span>
									<span className="hidden sm:block">
										<StatusBadge status={visit.status} />
									</span>
								</button>
								<IconButton
									className="self-center"
									icon={CalendarClock}
									label={t("moveTo")}
									onClick={() => patchParams({ move: visit.id })}
								/>
							</Card>
						</li>
					);
				})}
			</ul>
			<p className={cn("mt-3", LOOK.caption)}>
				{hasMouse ? t("dragHintMouse") : t("dragHintFinger")}
			</p>
		</>
	);
}
