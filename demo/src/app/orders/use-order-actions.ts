import { useTranslation } from "@verstat/i18n";
import { useToast } from "@verstat/ui";
import { useStatusOptions } from "../data/statuses";
import { useWorkshop } from "../data/store";
import type { Order, OrderStatus } from "../data/types";
import { go } from "../route";

interface OrderActions {
	remove: (order: Order) => void;
	repeat: (order: Order) => void;
	setStatus: (order: Order, status: OrderStatus) => void;
}

/** What is done with an order at once, from its menu and from its preview, with a way to undo it. */
export function useOrderActions(): OrderActions {
	const { t } = useTranslation("orders");
	const { addOrder, changeOrder, removeOrder, restoreOrder } = useWorkshop();
	const { optionsByValue } = useStatusOptions();
	const toast = useToast();

	return {
		remove: (order) => {
			removeOrder(order.id);
			toast({
				text: t("deleted", { id: order.id }),
				action: { label: t("restore"), onSelect: () => restoreOrder(order) },
			});
		},
		repeat: ({ id: _, ...copy }) => {
			const id = addOrder({ ...copy, status: "new", paid: false });
			toast({
				text: t("repeated", { id }),
				tone: "success",
				action: { label: t("open"), onSelect: () => go("orders", { open: id }) },
			});
		},
		setStatus: (order, status) => {
			if (status === order.status) return;
			changeOrder(order.id, { status });
			toast({
				text: t("statusChanged", { id: order.id, status: optionsByValue.get(status)?.title }),
				action: {
					label: t("undo"),
					onSelect: () => changeOrder(order.id, { status: order.status }),
				},
			});
		},
	};
}
