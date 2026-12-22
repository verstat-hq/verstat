import type { TableSort } from "@verstat/ui";

/** How a collection would answer a press on a header: a cycle of directions, Shift adds a key. */
export function nextSort(current: TableSort[], column: string, additive: boolean): TableSort[] {
	const index = current.findIndex((entry) => entry.column === column);
	const entry = current[index];
	if (additive) {
		if (!entry) return [...current, { column, direction: "asc" }];
		if (entry.direction === "asc") {
			return current.map((item, i) => (i === index ? { column, direction: "desc" } : item));
		}
		return current.filter((_, i) => i !== index);
	}
	if (current.length === 1 && entry) {
		return entry.direction === "asc" ? [{ column, direction: "desc" }] : [];
	}
	return [{ column, direction: "asc" }];
}
