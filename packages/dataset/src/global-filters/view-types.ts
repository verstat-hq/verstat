import type { CollectionName } from "@verstat/contract";
import type { GlobalFilterControl, GlobalFilterType } from "./define.js";

/**
 * The description of one global filter, everything needed to draw it.
 *
 * It is put together by whoever keeps the data of the filters: the type and the control come from
 * the declaration, the labels are the ready texts of the component, and the data comes from the
 * loading function. The components that draw get a list of descriptions, and know of nothing else.
 */
export interface GlobalFilterItem {
	/** The name of the filter in the declaration, the address and `loadData`. */
	key: string;
	/** What a person chooses. */
	type: GlobalFilterType;
	/** What the filter is shown by. */
	control: GlobalFilterControl;
	/** What it is called, as a translated text that is ready. */
	label: string;
	placeholder?: string;
	/** It is never empty: it can't be cleared. */
	required: boolean;
	/** Fixed by the place of the call: the value is shown, and the person can't change it. */
	fixed: boolean;
	/**
	 * The data of the filter as the loading function of the component gave it: for a period, the
	 * limits. `GlobalFilterField` turns it into the form that a control takes.
	 */
	data: unknown;
	/** Whose record is chosen, for a filter by a record of an entity: the select is found by it. */
	collection?: CollectionName;
	/** The name of the chosen record, for the same filter, `EntityFilterTexts.nameOf`. */
	nameOf?: (id: string) => string | null | undefined;
}

/**
 * What the panel and the sheet get, the two components where the filters are changed.
 *
 * It is only data and handlers: there are no decisions inside. What is changed and whether it can
 * be applied is told by the draft, and not by the component.
 */
export interface GlobalFilterEditorProps {
	/** The filters in the order they are declared. */
	items: readonly GlobalFilterItem[];
	/** The values being changed: the draft. */
	values: Readonly<Record<string, unknown>>;
	/** The preparation is over. Before that the controls are shown, and can't be changed. */
	isReady: boolean;
	/** The preparation failed: the controls are off, and nothing is loading. */
	isFailed?: boolean;
	/** Which filters differ from what is applied: they are marked when drawn. */
	changedKeys: ReadonlySet<string>;
	/** How many filters are changed. At zero there are no buttons of the draft. */
	changeCount: number;
	/** Whether "Apply" can be pressed. */
	canApply: boolean;
	onChange: (key: string, value: unknown) => void;
	onApply: () => void;
	onReset: () => void;
}
