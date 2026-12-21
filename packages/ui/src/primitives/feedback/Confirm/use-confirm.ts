import { useContext } from "react";
import { ConfirmContext } from "./confirm-context.js";
import type { ConfirmFn } from "./confirm-types.js";

/**
 * Ask for a confirmation from a handler.
 *
 * ```tsx
 * const confirm = useConfirm();
 *
 * async function handleRemove(id: string): Promise<void> {
 * 	if (!(await confirm({ title: t("deleteConfirm"), confirmLabel: t("delete") }))) return;
 * 	await remove(id);
 * }
 * ```
 *
 * Returns a function, not a pair of "state + component", because the question is asked
 * **in the middle of an action**: the code before it and after it stays in one place and
 * reads as it would without the confirmation. The provider draws the overlay.
 *
 * Throws if there is no provider above the tree. A silent `false` would be worse: every
 * confirmation would silently turn into a refusal, and half of the application's buttons
 * would stop working without a single message. A silent `true` is worse still.
 */
export function useConfirm(): ConfirmFn {
	const confirm = useContext(ConfirmContext);

	if (!confirm) {
		throw new Error("useConfirm requires a <ConfirmProvider> above the component tree");
	}

	return confirm;
}
