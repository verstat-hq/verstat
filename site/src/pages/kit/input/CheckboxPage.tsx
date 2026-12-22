import CheckboxGroupStand from "./CheckboxGroupStand";
import CheckboxStand from "./CheckboxStand";

/**
 * The tab of `checkbox`: the stand of the group and the stand of the single checkbox, each whole,
 * as one document describes both. The group comes first: a form takes it.
 */
export default function CheckboxPage(): React.ReactElement {
	return (
		<div className="space-y-12">
			<CheckboxGroupStand />
			<hr className="border-outline-variant" />
			<CheckboxStand />
		</div>
	);
}
