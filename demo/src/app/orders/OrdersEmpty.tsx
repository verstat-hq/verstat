import { useTranslation } from "@verstat/i18n";
import { cn, EmptyState } from "@verstat/ui";
import { ClipboardList, Plus, SearchX } from "@verstat/ui/icons";
import { LOOK } from "../look";
import { patchParams } from "../route";
import { NO_FILTERS, writeFilters } from "./filters";
import type { OrdersView } from "./use-orders";

/** Why there are no rows: they couldn't be read, or none fits what is asked for. */
export function NoRows({ view }: { view: OrdersView }): React.ReactElement {
	const { t } = useTranslation(["orders", "common"]);
	const { query } = view.filters;

	if (view.records.isFailed)
		return (
			<EmptyState
				tone="error"
				title={t("failedTitle")}
				description={t("common:failedText")}
				action={{ label: t("common:retry"), onClick: view.records.retry }}
			/>
		);
	return (
		<EmptyState
			icon={SearchX}
			title={t("notFoundTitle")}
			description={query ? t("notFoundQuery", { query }) : t("notFoundFilters")}
			action={{
				label: t("clearAll"),
				onClick: () => patchParams(writeFilters({ ...NO_FILTERS, status: "all", query: "" })),
			}}
		/>
	);
}

/** No order was ever made: nothing to filter, so this stands in place of the whole list. */
export function NoOrdersYet(): React.ReactElement {
	const { t } = useTranslation("orders");
	return (
		<div className={cn(LOOK.panel, "flex flex-1 items-center justify-center pb-10")}>
			<EmptyState
				icon={ClipboardList}
				title={t("noneTitle")}
				description={t("noneText")}
				action={{ label: t("create"), icon: Plus, onClick: () => patchParams({ form: "1" }) }}
			/>
		</div>
	);
}
