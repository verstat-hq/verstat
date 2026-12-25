import { type Ref, type RefCallback, useCallback } from "react";

/** One `ref` for two that want the same element. It is the same while the two are, so it isn't set anew. */
export function useBothRefs<T>(first: Ref<T>, second: Ref<T>): RefCallback<T> {
	return useCallback(
		(element: T | null) => {
			const letGoFirst = give(first, element);
			const letGoSecond = give(second, element);
			return () => {
				letGoFirst();
				letGoSecond();
			};
		},
		[first, second],
	);
}

/** Gives the element to one `ref`, and returns what takes it back. */
function give<T>(ref: Ref<T>, element: T | null): () => void {
	if (typeof ref === "function") {
		const cleanup = ref(element);
		return typeof cleanup === "function" ? cleanup : () => void ref(null);
	}
	if (!ref) return () => {};
	ref.current = element;
	return () => {
		ref.current = null;
	};
}
