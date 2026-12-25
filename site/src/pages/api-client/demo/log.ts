import { useSyncExternalStore } from "react";

/** How many lines a page shows: the last ones. */
const LINES = 6;

/** The lines a demo writes outside React, and a page shows. */
export class Log {
	private lines: readonly string[] = [];
	private readonly listeners = new Set<() => void>();

	add(line: string): void {
		this.set([...this.lines, line].slice(-LINES));
	}

	clear(): void {
		this.set([]);
	}

	readonly subscribe = (listener: () => void): (() => void) => {
		this.listeners.add(listener);
		return () => this.listeners.delete(listener);
	};

	readonly read = (): readonly string[] => this.lines;

	private set(lines: readonly string[]): void {
		this.lines = lines;
		for (const listener of this.listeners) listener();
	}
}

/** The lines of a log as a block of code; an empty one is a dash. */
export function useLogText(log: Log): string {
	const lines = useSyncExternalStore(log.subscribe, log.read);
	return lines.length > 0 ? lines.join("\n") : "—";
}
