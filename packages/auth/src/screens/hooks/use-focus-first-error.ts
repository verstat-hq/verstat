import { type RefObject, useCallback, useEffect, useRef, useState } from "react";

/**
 * Puts the focus into the first field with an error: whoever has pressed "Save" sees not only what
 * is wrong, but where.
 *
 * It is called in the same handler that puts the error into the state, and works after the render:
 * before it the field has no `aria-invalid` yet. Waiting for a frame, `requestAnimationFrame`, won't
 * do here: after an answer of the server the frame may come before React has drawn the error.
 */
export function useFocusFirstError(): {
	formRef: RefObject<HTMLFormElement | null>;
	focusFirstError: () => void;
} {
	const formRef = useRef<HTMLFormElement>(null);
	const [request, setRequest] = useState(0);

	useEffect(() => {
		if (request === 0) return;
		formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
	}, [request]);

	const focusFirstError = useCallback(() => setRequest((current) => current + 1), []);
	return { formRef, focusFirstError };
}
