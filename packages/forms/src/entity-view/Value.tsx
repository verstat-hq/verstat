import { ControlKind } from "../entity-form/control-kind.js";
import { useValueContext } from "./value-context.js";
import { Empty, renderValue } from "./value-registry.js";

export interface ValueProps {
	name: string;
	/**
	 * What to show in place of what the kind of the field gives; the label stays that of the attribute.
	 * A link needs it, as the screen knows the title of the linked record, and so does the value of a
	 * control of the project's own. Given and empty, while the title is being read or when there is no
	 * record, it is a dash.
	 */
	children?: React.ReactNode;
}

/**
 * The value of a field: a pair of a label and a value, two cells of the grid of the list.
 *
 * It gives a fragment and not a wrapper: a wrapper would be one cell, and the lines would no longer
 * stand under one another. For the same reason it has no `ref` and no props of an element.
 *
 * **An empty field is a dash, and doesn't vanish.** A person can tell "not filled in" from "hidden
 * from me" only when both lines are there.
 */
export function Value(props: ValueProps): React.ReactElement {
	const { name, children } = props;
	const { fields, entity } = useValueContext();

	const field = fields[name];
	if (!field) {
		throw new Error(
			`@verstat/forms: the field "${name}" isn't in the model, or is managed: there is nothing to show.`,
		);
	}

	const value = entity?.[name] ?? null;
	// By whether the prop is there, and not by its value: `{group?.name}` is `undefined` until the
	// group has come, and that is "nothing to show yet", and not "no title was given".
	const rendered =
		"children" in props ? (
			isEmptyNode(children) ? (
				<Empty />
			) : (
				children
			)
		) : (
			renderValue({ field, value })
		);

	// A text of many lines takes both columns, but only when there is one. An empty one needs an
	// ordinary line: its label and its dash would otherwise go to the left edge, away from the rest.
	const isEmptyText = value === null || value === undefined || value === "";
	if (field.control === ControlKind.Textarea && !isEmptyText) {
		return (
			<>
				<dt className="col-span-2 text-caption text-on-surface-variant">{field.attribute.label}</dt>
				<dd className="col-span-2 -mt-1.5 text-body text-on-surface whitespace-pre-line">
					{rendered}
				</dd>
			</>
		);
	}

	// The value is pressed to the right: the column is wider than any value, and at the left there would
	// be a hole across the panel.
	return (
		<>
			<dt className="text-caption text-on-surface-variant">{field.attribute.label}</dt>
			<dd className="min-w-0 text-body text-on-surface text-right">{rendered}</dd>
		</>
	);
}

function isEmptyNode(node: React.ReactNode): boolean {
	return node === undefined || node === null || node === "" || node === false;
}
