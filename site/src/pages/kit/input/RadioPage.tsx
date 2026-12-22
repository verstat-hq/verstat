import RadioGroupStand from "./RadioGroupStand";
import RadioStand from "./RadioStand";

/**
 * The tab of `radio`: the stand of the group and the stand of the single radio button, each whole,
 * as one document describes both. The group comes first: a form takes it.
 */
export default function RadioPage(): React.ReactElement {
	return (
		<div className="space-y-12">
			<RadioGroupStand />
			<hr className="border-outline-variant" />
			<RadioStand />
		</div>
	);
}
