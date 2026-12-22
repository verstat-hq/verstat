import { useTranslation } from "@verstat/i18n";
import type { NavWorkspaceItem } from "@verstat/ui";
import {
	CalendarDays,
	ChartColumn,
	ClipboardList,
	CreditCard,
	Package,
	Receipt,
	Settings,
	Smartphone,
	Tags,
	UserCog,
	Users,
	Wallet,
	Wrench,
} from "@verstat/ui/icons";
import { useMemo } from "react";

/**
 * The made-up navigation of the nested shell: a repair workshop, like the other examples of this
 * group.
 *
 * Made so that it shows everything the panels of the shell can do: three workspaces (the accordion,
 * and the switcher in the system menu), five modules in the first one (exactly the limit of the
 * bottom bar), badges on modules, tabs with badges, a single tab, and a module with no tabs at all.
 *
 * A hook, not a constant: the labels depend on the language.
 */
export function useDemoNav(): NavWorkspaceItem[] {
	const { t } = useTranslation("kitOverlays");

	return useMemo<NavWorkspaceItem[]>(
		() => [
			{
				id: "service",
				label: t("shell.nav.workspace.service"),
				icon: Wrench,
				modules: [
					{
						id: "repairs",
						label: t("shell.nav.module.repairs"),
						icon: ClipboardList,
						badge: 14,
						tabs: [
							{ id: "queue", label: t("shell.nav.tab.queue"), badge: 7 },
							{ id: "diagnostics", label: t("shell.nav.tab.diagnostics"), badge: 2 },
							{ id: "in-progress", label: t("shell.nav.tab.inProgress"), badge: 5 },
							{ id: "ready", label: t("shell.nav.tab.ready") },
							{ id: "archive", label: t("shell.nav.tab.archive") },
						],
					},
					{
						id: "clients",
						label: t("shell.nav.module.clients"),
						icon: Users,
						tabs: [
							{ id: "people", label: t("shell.nav.tab.people") },
							{ id: "companies", label: t("shell.nav.tab.companies") },
						],
					},
					{
						// A single tab: the sidebar shows it, the strip of a phone doesn't.
						id: "devices",
						label: t("shell.nav.module.devices"),
						icon: Smartphone,
						tabs: [{ id: "catalogue", label: t("shell.nav.tab.catalogue") }],
					},
					{
						id: "parts",
						label: t("shell.nav.module.parts"),
						icon: Package,
						badge: 3,
						tabs: [
							{ id: "stock", label: t("shell.nav.tab.stock") },
							{ id: "orders", label: t("shell.nav.tab.orders"), badge: 3 },
						],
					},
					{
						// A module with no tabs.
						id: "schedule",
						label: t("shell.nav.module.schedule"),
						icon: CalendarDays,
					},
				],
			},
			{
				id: "finance",
				label: t("shell.nav.workspace.finance"),
				icon: Wallet,
				modules: [
					{
						id: "invoices",
						label: t("shell.nav.module.invoices"),
						icon: Receipt,
						badge: 4,
						tabs: [
							{ id: "unpaid", label: t("shell.nav.tab.unpaid"), badge: 4 },
							{ id: "paid", label: t("shell.nav.tab.paid") },
						],
					},
					{ id: "payments", label: t("shell.nav.module.payments"), icon: CreditCard },
					{ id: "reports", label: t("shell.nav.module.reports"), icon: ChartColumn },
				],
			},
			{
				id: "workshop",
				label: t("shell.nav.workspace.workshop"),
				icon: Settings,
				modules: [
					{ id: "team", label: t("shell.nav.module.team"), icon: UserCog },
					{ id: "price-list", label: t("shell.nav.module.priceList"), icon: Tags },
				],
			},
		],
		[t],
	);
}
