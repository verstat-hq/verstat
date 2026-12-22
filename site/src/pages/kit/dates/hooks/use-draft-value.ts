import { useState } from "react";

/** A value with a draft: what a picker holds around `PickerWrapper`. */
export interface DraftValue<T> {
	/** The panel is open. */
	open: boolean;
	/** The value taken: the trigger field shows it. */
	value: T;
	/** The draft: what is chosen in the open panel and not taken yet. */
	draft: T;
	/** Opens or closes the panel; on opening, the draft is taken from the value. */
	setOpen: (open: boolean) => void;
	setDraft: (draft: T) => void;
	/** Takes a value at once, past the draft: when there is no "Apply" button. */
	commit: (value: T) => void;
	/** The draft becomes the value: the handler of `onApply`. */
	apply: () => void;
	/** The draft goes back to the value: the handler of `onRevert`. */
	revert: () => void;
}

/**
 * The state of a picker of one's own: the panel, the value and the draft.
 *
 * The same order as in the pickers of the kit: `PickerWrapper` holds no value, so a choice in the
 * panel gathers in the draft and goes into the value on "Apply".
 */
export function useDraftValue<T>(initial: T): DraftValue<T> {
	const [open, setOpenState] = useState(false);
	const [value, setValue] = useState<T>(initial);
	const [draft, setDraft] = useState<T>(initial);

	function setOpen(next: boolean): void {
		if (next) setDraft(value);
		setOpenState(next);
	}

	function commit(next: T): void {
		setValue(next);
		setDraft(next);
	}

	return {
		open,
		value,
		draft,
		setOpen,
		setDraft,
		commit,
		apply: () => setValue(draft),
		revert: () => setDraft(value),
	};
}
