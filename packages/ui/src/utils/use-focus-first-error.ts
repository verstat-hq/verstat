import { type RefObject, useCallback, useEffect, useRef, useState } from "react";
import { focusFirstErrorIn } from "./focus-first-error.js";

/**
 * Puts the focus into the first field with an error: whoever has pressed "Save" sees not only what is
 * wrong, but where.
 *
 * Call it in the handler that shows the errors: the focus moves after they are drawn, as a field has no
 * `aria-invalid` before that. It goes for the answer of a server too. A collapsed section with the error
 * in it is opened.
 *
 * @example
 * const { formRef, focusFirstError } = useFocusFirstError();
 *
 * function save() {
 *   setIsChecked(true);
 *   if (!name.trim()) return focusFirstError();
 *   // …send it
 * }
 *
 * <form ref={formRef}>…</form>
 */
export function useFocusFirstError<TElement extends HTMLElement = HTMLFormElement>(): {
	/** The box of the fields: a form, or any element around them. */
	formRef: RefObject<TElement | null>;
	focusFirstError: () => void;
} {
	const formRef = useRef<TElement>(null);
	const [request, setRequest] = useState(0);

	// Not by a frame, `requestAnimationFrame`: after an answer of a server it may come before React has
	// drawn the error.
	useEffect(() => {
		if (request === 0) return;
		if (formRef.current) focusFirstErrorIn(formRef.current);
	}, [request]);

	const focusFirstError = useCallback(() => setRequest((current) => current + 1), []);
	return { formRef, focusFirstError };
}
