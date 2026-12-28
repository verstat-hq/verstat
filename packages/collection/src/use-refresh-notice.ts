import type { LoadOutcome } from "@verstat/dataset";
import { useTranslation } from "@verstat/i18n";
import { type ToastHandle, type ToastOptions, useToast } from "@verstat/ui";
import { useEffect, useRef } from "react";

export interface RefreshNoticeInput {
	/** How the last reading ended: by it one sees that it did. */
	outcome: LoadOutcome | null;
	/**
	 * There is something to show. If not, the place of the records tells of the failure, and not a
	 * message.
	 */
	isReady: boolean;
	/** The failure of this reading; empty without one. */
	error: unknown;
	onRetry: () => void;
}

/**
 * The records couldn't be read again: a message says so, with "Try again", and the former records
 * stay on the screen.
 *
 * - The message stays until it is closed or the next reading is over: after a success it goes away,
 *   and after a failure a new one takes its place. There is one for a collection.
 * - **A filter was changed and the records are the former ones: it says exactly that.** Otherwise
 *   November under the words "December" would be read as December.
 * - Leaving the screen takes the message along: there is nothing to try again.
 */
export function useRefreshNotice(input: RefreshNoticeInput): void {
	const { t } = useTranslation("collection");
	const toast = useToast();
	const notice = useRef<ToastHandle | null>(null);
	// By which filters the records on the screen were read.
	const shownFilter = useRef<string | null>(null);
	const texts = {
		refreshFailed: t("refreshFailed"),
		filterFailed: t("filterFailed"),
		retry: t("dataset:screenState.retry"),
	};
	const latest = useRef({ ...input, texts });
	latest.current = { ...input, texts };

	const { outcome } = input;
	useEffect(() => {
		if (!outcome) return;
		const { isReady, error, texts: say } = latest.current;
		if (!isReady || !error) {
			notice.current?.close();
			notice.current = null;
			if (isReady) shownFilter.current = outcome.filterKey;
			return;
		}
		const isOtherFilter = shownFilter.current !== null && shownFilter.current !== outcome.filterKey;
		const content: ToastOptions = {
			text: isOtherFilter ? say.filterFailed : say.refreshFailed,
			tone: "error",
			action: { label: say.retry, onSelect: () => latest.current.onRetry() },
		};
		// It failed again, so it is the same message, and not a second one beside it; one that was
		// closed comes back.
		if (notice.current) notice.current.update(content);
		else notice.current = toast(content);
	}, [outcome, toast]);

	useEffect(() => () => notice.current?.close(), []);
}
