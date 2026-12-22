import { useFormField } from "@verstat/ui";
import { useEffect } from "react";

/** What `useFormField()` gives a control inside `FormField`. */
export interface FormFieldSnapshot {
	id: string;
	helperId: string | undefined;
	hasError: boolean;
	disabled: boolean | undefined;
}

export interface FormFieldProbeProps {
	/** Gets what was read; `null` means there is no `FormField` above the probe. */
	onRead: (snapshot: FormFieldSnapshot | null) => void;
}

/**
 * A probe of the stand: it stands in the place of a control, reads `useFormField()` and hands what
 * it read out, and the showcase shows it in its block of the value. It draws nothing itself.
 */
export function FormFieldProbe({ onRead }: FormFieldProbeProps): null {
	const field = useFormField();

	// `FormField` builds the object of its context again at every render, so the effect holds on to
	// its fields, not to the object itself: otherwise reading and writing the state of the stand
	// would chase each other in a circle.
	const isInside = field !== null;
	const id = field?.id ?? "";
	const helperId = field?.helperId;
	const hasError = field?.hasError ?? false;
	const disabled = field?.disabled;

	useEffect(() => {
		onRead(isInside ? { id, helperId, hasError, disabled } : null);
	}, [onRead, isInside, id, helperId, hasError, disabled]);

	return null;
}
