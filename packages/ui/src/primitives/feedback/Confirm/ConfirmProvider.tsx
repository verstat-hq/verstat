import { useTranslation } from "@verstat/i18n";
import { useCallback, useMemo, useRef, useState } from "react";
import { useLayoutMode } from "../../../environment/useLayoutMode.js";
import { BottomSheet } from "../BottomSheet/index.js";
import { Modal } from "../Modal/index.js";
import { ConfirmActions } from "./ConfirmActions.js";
import { ConfirmContext } from "./confirm-context.js";
import type { ConfirmOptions, ConfirmSurface } from "./confirm-types.js";

export interface ConfirmProviderProps {
	/**
	 * The surface of the question for the whole application. By default `modal` — how a
	 * confirmation looked before this provider.
	 *
	 * Changing the value here changes the look of all confirmations at once and touches no
	 * call: the caller doesn't choose the surface and doesn't know about it.
	 */
	surface?: ConfirmSurface;
	children: React.ReactNode;
}

/** An open question together with the way to answer it. */
interface PendingConfirm {
	options: ConfirmOptions;
	settle: (agreed: boolean) => void;
}

/**
 * The provider of confirmations: holds **one** question for the whole application and draws
 * it on the chosen surface.
 *
 * **Why a provider, not a component next to the button.** A confirmation is needed from a
 * handler ("delete?" → delete or not), while a component lives in the markup: every place
 * would have to keep its own `pending` state, its own overlay, and remember that the action
 * goes on after the answer. That is exactly how it was before: only the shell of a preview
 * could ask for a confirmation, and lists deleted without asking.
 *
 * **One question at a time, and a second one doesn't queue.** While a question is open, the
 * interface under it is blocked by the overlay: a second question has nowhere to come from,
 * and a queue for that case would be a mechanism without a consumer. If one comes anyway
 * (from code, from a timer), the previous one is closed with a refusal: two questions can't
 * be shown at once, and losing the new one silently is worse than cancelling the old one,
 * because the person hasn't answered the old one yet.
 */
export function ConfirmProvider({
	surface = "modal",
	children,
}: ConfirmProviderProps): React.ReactElement {
	const { t } = useTranslation("ui");
	const isMobile = useLayoutMode() === "mobile";
	const [pending, setPending] = useState<PendingConfirm | null>(null);

	// The last question is held in a ref, so that `confirm` isn't recreated on every show:
	// it goes into the dependencies of the callers' effects.
	const pendingRef = useRef<PendingConfirm | null>(null);

	const confirm = useCallback((options: ConfirmOptions): Promise<boolean> => {
		// The previous question is closed with a refusal — see the comment on the component.
		pendingRef.current?.settle(false);

		return new Promise<boolean>((resolve) => {
			const next: PendingConfirm = {
				options,
				settle: (agreed) => {
					// Answer exactly once: `Esc` after a click on a button must not send a second
					// answer to the same question.
					if (pendingRef.current !== next) return;
					pendingRef.current = null;
					setPending(null);
					resolve(agreed);
				},
			};
			pendingRef.current = next;
			setPending(next);
		});
	}, []);

	const value = useMemo(() => confirm, [confirm]);

	const options = pending?.options;
	const useSheet = surface === "sheet" || (surface === "auto" && isMobile);

	// The part shared by both surfaces: their API matches exactly as far as a confirmation
	// needs — the title, the footer, closing.
	const overlayProps = {
		open: true,
		onClose: () => pending?.settle(false),
		title: options?.title,
		// The footer is assembled by hand, not with the `primaryAction`/`secondaryAction`
		// shortcuts: they can't give the agreement its red tone. The reason is in `ConfirmActions`.
		actions: (
			<ConfirmActions
				confirmLabel={options?.confirmLabel ?? t("confirm.agree")}
				cancelLabel={options?.cancelLabel ?? t("cancel")}
				tone={options?.tone ?? "danger"}
				onConfirm={() => pending?.settle(true)}
				onCancel={() => pending?.settle(false)}
			/>
		),
	};

	/**
	 * The content of the question. A confirmation without a detail is normal: the title is enough
	 * then, and the content is `null`, not an empty `<div>` — the overlays pad their content, and
	 * only where there is none is there no padding of it.
	 */
	const content = options?.description ? (
		<p className="text-body text-on-surface-variant wrap-anywhere">{options.description}</p>
	) : null;

	return (
		<ConfirmContext.Provider value={value}>
			{children}

			{pending &&
				(useSheet ? (
					<BottomSheet {...overlayProps}>{content}</BottomSheet>
				) : (
					<Modal {...overlayProps} size="sm">
						{content}
					</Modal>
				))}
		</ConfirmContext.Provider>
	);
}
