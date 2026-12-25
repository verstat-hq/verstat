/** What came of it. Without a tone it is simply done, as most of the time. */
export type ToastTone = "success" | "error";

export interface ToastOptions {
	/** What is done: "Order 1042 is deleted". Three lines at most. */
	text: string;
	/** One thing to do about it: to undo, to open, to try again. The toast closes by it. */
	action?: { label: string; onSelect: () => void };
	/** An error is announced at once, and stays until it is closed. */
	tone?: ToastTone;
	/** The work still goes on: a spinner, and the toast waits for `update`. */
	loading?: boolean;
	/**
	 * How long it stays, ms; `Infinity`: until it is closed. By default 5 seconds, 10 with an action, and
	 * an error and a work that goes on stay.
	 */
	duration?: number;
	/** A line at the bottom edge that shrinks as the time runs. By default as the provider says. */
	timer?: boolean;
}

export interface ToastHandle {
	/** Shows something else in the same toast, with a time of its own; one that has gone comes back. */
	update: (options: string | ToastOptions) => void;
	close: () => void;
}

/** Shows a toast, and gives the handle of it. */
export type ToastFn = (options: string | ToastOptions) => ToastHandle;

/** A toast on the screen. Inner. */
export interface ToastItem extends ToastOptions {
	id: number;
	/** Grows with every `update`: the time starts anew. */
	version: number;
	/** It is closed, and its animation plays. */
	leaving: boolean;
}

/** How long one stays that says no time of its own, ms. */
const PLAIN = 5_000;
const WITH_ACTION = 10_000;

/** How long a toast stays, ms; `Infinity`: until it is closed. */
export function lifeOf({ duration, loading, tone, action }: ToastOptions): number {
	if (duration !== undefined) return duration;
	if (loading || tone === "error") return Number.POSITIVE_INFINITY;
	return action ? WITH_ACTION : PLAIN;
}
