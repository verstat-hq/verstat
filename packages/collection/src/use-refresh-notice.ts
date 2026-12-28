import type { LoadOutcome } from "@verstat/dataset";
import { useTranslation } from "@verstat/i18n";
import { type ToastHandle, type ToastOptions, useToast } from "@verstat/ui";
import { useEffect, useRef, useState } from "react";

type FilterValuesByKey = Readonly<Record<string, unknown>>;

/** The records on the screen are by other filters than the person has applied: those didn't load. */
export interface FormerFilters {
	/** The values that couldn't be read by. */
	wanted: FilterValuesByKey;
	/** The values that the records on the screen were read by. */
	shown: FilterValuesByKey;
}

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
	/** The values of the global filters that are applied now. */
	applied: FilterValuesByKey;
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
 *
 * **It gives back whose records are on the screen,** while they are by other filters than those that
 * are applied: a message can be closed, and the wrong period would stay under the right name.
 */
export function useRefreshNotice(input: RefreshNoticeInput): FormerFilters | null {
	const { t } = useTranslation("collection");
	const toast = useToast();
	const notice = useRef<ToastHandle | null>(null);
	// By which filters the records on the screen were read.
	const shownFilter = useRef<{ key: string; values: FilterValuesByKey } | null>(null);
	const [former, setFormer] = useState<FormerFilters | null>(null);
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
		const { isReady, error, applied, texts: say } = latest.current;
		if (!isReady || !error) {
			notice.current?.close();
			notice.current = null;
			if (isReady) shownFilter.current = { key: outcome.filterKey, values: applied };
			setFormer(null);
			return;
		}
		const shown = shownFilter.current;
		const isOtherFilter = shown !== null && shown.key !== outcome.filterKey;
		setFormer(isOtherFilter ? { wanted: applied, shown: shown.values } : null);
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

	return former;
}
