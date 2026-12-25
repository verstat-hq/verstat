import { useContext } from "react";
import { ToastContext } from "./toast-context.js";
import type { ToastFn } from "./toast-types.js";

/**
 * Tell a person from a handler what is done, and let them undo it.
 *
 * ```tsx
 * const toast = useToast();
 *
 * function handleRemove(order: Order): void {
 * 	remove(order.id);
 * 	toast({
 * 		text: t("removed", { number: order.id }),
 * 		action: { label: t("undo"), onSelect: () => restore(order) },
 * 	});
 * }
 * ```
 *
 * The function stays the same between renders. It throws without a provider above the tree: a message
 * that silently doesn't come looks like an action that did nothing.
 */
export function useToast(): ToastFn {
	const toast = useContext(ToastContext);

	if (!toast) {
		throw new Error("useToast requires a <ToastProvider> above the component tree");
	}

	return toast;
}
