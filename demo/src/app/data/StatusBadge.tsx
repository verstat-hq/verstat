import { Badge } from "@verstat/ui";
import { badgeTone } from "#kit-look";
import { useStatusOptions } from "./statuses";
import type { OrderStatus } from "./types";

/** The status of an order, one look for the whole application. */
export function StatusBadge({ status }: { status: OrderStatus }): React.ReactElement {
	const { optionsByValue } = useStatusOptions();
	const option = optionsByValue.get(status);
	return (
		<Badge
			label={option?.title ?? status}
			icon={option?.icon}
			{...badgeTone(option?.tone ?? "neutral")}
		/>
	);
}
