import { type DateTimeRangeValue, useDateTimeRangeText } from "@verstat/ui";

/**
 * Types an application lets TypeScript infer from the kit, exported with no annotation.
 *
 * The type check is the test: the site compiles with `declaration: true`, as an application may, and
 * for an export like these TypeScript has to write the type by a name of a public entry. A type
 * declared under another name in a file the package doesn't export fails it with TS2883, TS2742
 * before TypeScript 7.
 */

interface Filter<T> {
	initial: T;
}

const filter = <T>(initial: T): Filter<T> => ({ initial });

/** The filters of an application, with a period among them. */
export const filters = { period: filter<DateTimeRangeValue | null>(null) };

/** A hook of an application over a hook of the kit. */
export const usePeriodText = () => useDateTimeRangeText();
