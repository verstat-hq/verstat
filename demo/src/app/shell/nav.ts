import { useTranslation } from "@verstat/i18n";
import type { NavWorkspaceItem } from "@verstat/ui";
import {
	Boxes,
	Building2,
	CalendarDays,
	ChartColumn,
	ClipboardList,
	Settings,
	Users,
	Wrench,
} from "@verstat/ui/icons";
import { useMemo } from "react";
import { useRecordsState } from "../data/records";
import { useWorkshop } from "../data/store";

/** The two workspaces and their modules; a module with several pages has tabs. */
export function useNav(): NavWorkspaceItem[] {
	const { t } = useTranslation("nav");
	const workshop = useWorkshop();
	const isNone = useRecordsState().mode === "empty";
	const orders = isNone ? [] : workshop.orders;
	const parts = isNone ? [] : workshop.parts;
	const open = orders.filter((order) => ["new", "work", "wait"].includes(order.status)).length;
	const low = parts.filter((part) => part.count < part.min && part.ordered === 0).length;

	// What has run out and isn't on its way: work stops without it, so its number calls to look.
	const gone = parts.filter((part) => part.count === 0 && part.ordered === 0).length;

	return useMemo(
		() => [
			{
				id: "workshop",
				label: t("workshop"),
				icon: Wrench,
				modules: [
					{ id: "orders", label: t("orders"), icon: ClipboardList, badge: open || undefined },
					{ id: "calendar", label: t("calendar"), icon: CalendarDays },
					{ id: "clients", label: t("clients"), icon: Users },
					{
						id: "stock",
						label: t("stock"),
						icon: Boxes,
						badge: gone || undefined,
						badgeTone: "signal",
						tabs: [
							{ id: "parts", label: t("parts") },
							{ id: "purchase", label: t("purchase"), badge: low || undefined },
						],
					},
				],
			},
			{
				id: "management",
				label: t("management"),
				icon: Building2,
				modules: [
					{
						id: "reports",
						label: t("reports"),
						icon: ChartColumn,
						tabs: [
							{ id: "money", label: t("money") },
							{ id: "test", label: t("test") },
						],
					},
					{
						id: "settings",
						label: t("settings"),
						icon: Settings,
						tabs: [
							{ id: "look", label: t("look") },
							{ id: "workshop", label: t("company") },
							{ id: "access", label: t("access") },
							{ id: "service", label: t("service") },
						],
					},
				],
			},
		],
		[t, open, low, gone],
	);
}
