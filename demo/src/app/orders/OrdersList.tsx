import { useTranslation } from "@verstat/i18n";
import { Card, cn, FloatingToolbar, IconButton, Menu, Skeleton, VirtualList } from "@verstat/ui";
import { Ellipsis, Plus, RefreshCw, SlidersHorizontal } from "@verstat/ui/icons";
import { timeOf } from "../data/generate";
import { StatusBadge } from "../data/StatusBadge";
import { useWorkshop } from "../data/store";
import { useTexts } from "../data/texts";
import { LOOK } from "../look";
import { patchParams } from "../route";
import { countFilters } from "./filters";
import { NoRows } from "./OrdersEmpty";
import { useOrderMenu } from "./use-order-menu";
import type { OrdersView } from "./use-orders";

/** The height of a card: a name of one line, and the client with the status under it. */
const CARD = 74;
const TOOLBAR = 80;

export function OrdersList({ view }: { view: OrdersView }): React.ReactElement {
	const { t } = useTranslation("orders");
	const { client } = useWorkshop();
	const texts = useTexts();

	const menuOf = useOrderMenu();

	const last = view.rows.at(-1);

	return (
		<>
			<div className="flex-1">
				<div className={LOOK.list}>
					<VirtualList
						scroll="page"
						aria-label={t("title")}
						rows={view.rows}
						rowKey="id"
						rowHeight={CARD}
						insets={{ bottom: TOOLBAR }}
						groups={view.groups}
						renderGroupHeader={(group) => (
							<span className="flex items-baseline gap-2">
								{group.header.name}
								<span className={LOOK.caption}>{texts.sum(group.header.sum)}</span>
							</span>
						)}
						loading={view.records.isLoading}
						empty={<NoRows view={view} />}
						renderSkeleton={(index) => (
							<div className="flex gap-3 text-sm">
								<Skeleton className="w-9" />
								<div className="min-w-0 flex-1">
									<Skeleton className={["w-4/5", "w-3/5", "w-11/12", "w-2/3"][index % 4]} />
									<div className={cn("mt-1 flex justify-between gap-6", LOOK.caption)}>
										<Skeleton className={["w-2/5", "w-1/2", "w-1/3"][index % 3]} />
										<Skeleton className="w-16" />
									</div>
								</div>
							</div>
						)}
						renderRow={(row) => (
							<Card
								variant="outlined"
								padding="sm"
								interactive
								aria-label={`${timeOf(row.minute)} ${texts.order(row)}`}
								className={cn("h-full justify-center", LOOK.listRow(row === last))}
								onClick={() => patchParams({ open: row.id })}
							>
								<div className="flex gap-3">
									<span className="w-11 shrink-0 font-semibold text-on-surface text-sm">
										{timeOf(row.minute)}
									</span>
									<div className="min-w-0 flex-1">
										<div className="truncate font-semibold text-on-surface text-sm">
											{texts.order(row)}
										</div>
										<div className="mt-1 flex items-center justify-between gap-2">
											<span className={cn("truncate", LOOK.caption)}>
												{texts.client(client(row.clientId))}
											</span>
											<StatusBadge status={row.status} />
										</div>
									</div>
									<div className="-my-1 -mr-1 flex shrink-0 items-center">
										<Menu
											{...menuOf(row)}
											trigger={<IconButton icon={Ellipsis} label={t("actions")} />}
										/>
									</div>
								</div>
							</Card>
						)}
					/>
				</div>
			</div>
			<div className="pointer-events-none sticky bottom-[var(--app-shell-bottom,0px)] z-30 h-0">
				<div className="absolute inset-x-0 bottom-0">
					<FloatingToolbar
						onSearch={(query) => patchParams({ q: query || null })}
						searchValue={view.filters.query}
						searchPlaceholder={t("search")}
						actions={[
							{ icon: RefreshCw, label: t("refresh"), onClick: view.records.reload },
							{
								icon: SlidersHorizontal,
								label: t("filters"),
								badge: countFilters(view.filters),
								onClick: () => patchParams({ filters: "1" }),
							},
						]}
						primaryAction={{
							icon: Plus,
							label: t("create"),
							onClick: () => patchParams({ form: "1" }),
						}}
					/>
				</div>
			</div>
		</>
	);
}
