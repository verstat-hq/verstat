import { useTranslation } from "@verstat/i18n";
import {
	Card,
	cn,
	EmptyState,
	IconButton,
	LoadingBar,
	pressable,
	Skeleton,
	SkeletonGroup,
	useDragOrder,
	useHasPointerFine,
} from "@verstat/ui";
import { CalendarClock, CalendarPlus, GripVertical, Plus } from "@verstat/ui/icons";
import { zonedWallTimeToUtc } from "@verstat/values";
import { TIME_ZONE, timeOf } from "../data/generate";
import { useRecords } from "../data/records";
import { StatusBadge } from "../data/StatusBadge";
import { useWorkshop } from "../data/store";
import { useTexts } from "../data/texts";
import type { Order } from "../data/types";
import { LOOK } from "../look";
import { patchParams } from "../route";

/** The visits of a day in the order of the road; dragged, they change their hours. */
export function DayVisits({ visits, day }: { visits: Order[]; day: string }): React.ReactElement {
	const { t } = useTranslation(["calendar", "common"]);
	const { client, master, changeOrder } = useWorkshop();
	const texts = useTexts();
	const hasMouse = useHasPointerFine();
	const records = useRecords(`day ${day}`, 0.5);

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

	if (records.isFirst) return <DayVisitsSkeleton />;
	if (records.isFailed)
		return (
			<EmptyState
				tone="error"
				title={t("failedTitle")}
				action={{ label: t("common:retry"), onClick: records.retry }}
			/>
		);
	if (visits.length === 0 || records.isEmpty)
		return (
			<EmptyState
				icon={CalendarPlus}
				title={t("freeDay")}
				description={t("freeText")}
				action={{ label: t("create"), icon: Plus, onClick: () => patchParams({ form: "1" }) }}
			/>
		);

	return (
		<>
			<ul className="relative flex flex-col gap-2" aria-busy={records.isAgain || undefined}>
				{records.isAgain && (
					<li aria-hidden="true" className="absolute inset-x-0 -top-2">
						<LoadingBar className="rounded-pill" />
					</li>
				)}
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

const CLIENTS = ["w-3/5", "w-2/5", "w-1/2", "w-2/3"] as const;
const ADDRESSES = ["w-1/3", "w-1/2", "w-2/5", "w-1/4"] as const;

/** The visits that haven't come yet, in the same cards. */
function DayVisitsSkeleton(): React.ReactElement {
	return (
		<SkeletonGroup className="flex flex-col gap-2">
			{CLIENTS.map((width, index) => (
				<Card key={width} variant="outlined" padding="none">
					<div className="flex items-center gap-3 px-4 py-2.5">
						<div className="text-body">
							<Skeleton className="w-10" />
						</div>
						<div className="min-w-0 flex-1">
							<div className="text-body">
								<Skeleton className={width} />
							</div>
							<div className="text-caption">
								<Skeleton className={ADDRESSES[index]} />
							</div>
						</div>
					</div>
				</Card>
			))}
		</SkeletonGroup>
	);
}
