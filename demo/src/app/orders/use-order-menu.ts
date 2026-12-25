import { useTranslation } from "@verstat/i18n";
import type { MenuContent } from "@verstat/ui";
import { CalendarClock, Copy, Eye, Phone, Trash2 } from "@verstat/ui/icons";
import { STATUSES, useStatusOptions } from "../data/statuses";
import { useWorkshop } from "../data/store";
import type { Order } from "../data/types";
import { patchParams } from "../route";
import { useOrderActions } from "./use-order-actions";

/** The menu of an order: the same by `⋯`, by a right click on its row, and on a phone. */
export function useOrderMenu(): (order: Order) => MenuContent {
	const { t } = useTranslation("orders");
	const { client } = useWorkshop();
	const { optionsByValue } = useStatusOptions();
	const actions = useOrderActions();

	return (order) => {
		const phone = client(order.clientId)?.phone;
		return {
			label: t("orderNumber", { id: order.id }),
			items: [
				{ label: t("open"), icon: Eye, onSelect: () => patchParams({ open: order.id }) },
				{
					label: t("move"),
					icon: CalendarClock,
					disabled: order.status === "done" && t("alreadyDone"),
					onSelect: () => patchParams({ move: order.id }),
				},
				{ label: t("repeat"), icon: Copy, onSelect: () => actions.repeat(order) },
				{
					label: t("callClient"),
					icon: Phone,
					caption: phone,
					onSelect: () => window.open(`tel:${phone}`, "_self"),
				},
				{
					label: t("statusLabel"),
					choice: "one",
					items: STATUSES.map((status) => ({
						label: optionsByValue.get(status)?.title ?? status,
						icon: optionsByValue.get(status)?.icon as React.ReactNode,
						checked: status === order.status,
						onSelect: () => actions.setStatus(order, status),
					})),
				},
				{
					items: [
						{
							label: t("delete"),
							icon: Trash2,
							danger: true,
							onSelect: () => actions.remove(order),
						},
					],
				},
			],
		};
	};
}
