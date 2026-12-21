import { useEffect } from "react";
import { checkGroups } from "./check-groups.js";
import type { RowGroup } from "./types.js";

/**
 * Warn in the console that the rows and the groups didn't come by the contract.
 *
 * A broken input would look like an error of the component, so the violations go
 * to the console. The check is always on, not only in development: the kit doesn't
 * know the mode of the build, and the check costs about a millisecond for 20 to 45
 * thousand rows.
 */
export function useCheckGroups(
	component: string,
	rowCount: number,
	groups: readonly RowGroup[] | undefined,
	rowKeyOf: (rowIndex: number) => string,
): void {
	useEffect(() => {
		const report = checkGroups(rowCount, groups, rowKeyOf);
		if (report.total === 0) return;
		console.warn(
			`${component}: the rows and groups didn't come by the contract, violations: ${report.total}:\n${report.messages.join("\n")}`,
		);
	}, [component, rowCount, groups, rowKeyOf]);
}
