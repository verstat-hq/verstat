import { useCallback, useRef, useState } from "react";

export interface CallbackLog {
	/** The latest calls, the newest first: `3. onSelectModule("service", "parts", "stock")`. */
	entries: readonly string[];
	/** Records a call of a callback with its arguments. */
	record: (name: string, ...args: unknown[]) => void;
}

/** An argument as code would write it. */
function formatArgument(value: unknown): string {
	return value === undefined ? "undefined" : JSON.stringify(value);
}

/**
 * The log of the callbacks of a component on its stand: what it called, and with which arguments.
 * An entry's number runs through the log, so two equal calls in a row show as two.
 */
export function useCallbackLog(limit = 8): CallbackLog {
	const [entries, setEntries] = useState<string[]>([]);
	const counter = useRef(0);

	const record = useCallback(
		(name: string, ...args: unknown[]): void => {
			counter.current += 1;
			const line = `${counter.current}. ${name}(${args.map(formatArgument).join(", ")})`;
			setEntries((previous) => [line, ...previous].slice(0, limit));
		},
		[limit],
	);

	return { entries, record };
}
