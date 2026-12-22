import { Count } from "@verstat/ui";
import type { TicketGroupHeader } from "./tickets";

/** The content of the header of a group: the list itself draws its frame, its indent by level and its arrow. */
export function TicketGroupLabel({ header }: { header: TicketGroupHeader }): React.ReactElement {
	return (
		<span>
			{header.label}
			<Count value={header.count} />
		</span>
	);
}
