/** The setting of one prop of a component on its stand. */
export interface ShowcaseControl {
	/** The name of the prop. */
	name: string;
	/** The kind of the control. */
	type: "select" | "switch" | "input" | "number" | "datetime" | "time";
	/** The label of the control. The name of the prop is written as it is; an explanation comes from a dictionary. */
	label: string;
	/** The options of a select. */
	options?: string[];
	/** The value at the start. */
	defaultValue: unknown;
}
