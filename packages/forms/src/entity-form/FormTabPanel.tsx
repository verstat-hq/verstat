import { type TabValue, TabView } from "@verstat/ui";
import { FormArea } from "./FormArea.js";

export interface FormTabPanelProps {
	/** The identifier of the tab in `items`, and the name of the area of the form */
	id: string;
	children: React.ReactNode;
	/** Put off the first drawing until the tab is opened: for lists of child records, not for fields */
	mount?: "eager" | "lazy";
	className?: string;
}

/**
 * A tab of a form: a panel of `TabView` and an area of the form in one.
 *
 * Apart, they would take the same `id` twice in two lines, and one day the two would differ: the
 * count of errors would show one tab, and the field with the error wait on another.
 */
export function FormTabPanel({
	id,
	children,
	mount = "eager",
	className,
}: FormTabPanelProps): React.ReactElement {
	return (
		<TabView.Panel id={id as TabValue} mount={mount} className={className}>
			<FormArea id={id}>{children}</FormArea>
		</TabView.Panel>
	);
}
