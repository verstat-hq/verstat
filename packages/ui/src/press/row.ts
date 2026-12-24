/**
 * Whether `element` is laid out as a row of a table: a `<tr>`, unless a product shows its rows as
 * blocks on a phone, or a `div` with `display: table-row`.
 */
export function isTableRow(element: Element): boolean {
	return getComputedStyle(element).display === "table-row";
}

/**
 * Lays the layer of the answer over the whole of `row`, a row of a table that was pressed at `node`.
 *
 * A row takes only cells. Anything else in it, even out of the flow, gets a cell around it, and the
 * columns move; in Safari some stay moved after it is gone. So the layer goes into a cell, and its
 * place is still counted from the row, as long as the cell isn't positioned.
 */
export function putIntoRow(layer: HTMLElement, row: HTMLElement, node: EventTarget | null): void {
	const seen = [...row.children].filter((cell) => getComputedStyle(cell).display !== "none");
	const pressed = seen.find((cell) => node instanceof Node && cell.contains(node)) ?? seen[0];
	if (!pressed) return;
	const cells = [pressed, ...seen];
	const free = cells.filter((cell) => getComputedStyle(cell).position === "static");

	// The layer looks as the row does, not as the cell it happens to be in.
	const { color, borderRadius } = getComputedStyle(row);
	Object.assign(layer.style, { color, borderRadius, inset: "0px" });
	(free[0] ?? pressed).prepend(layer);
	if (distances(layer, row).every((distance) => Math.abs(distance) < 1)) {
		layer.style.inset = "";
		return;
	}

	// The cell holds the layer when every cell is positioned, and is made to hold it in Safari before
	// 27, where a row holds nothing and the layer would cover whatever is positioned around the table.
	// Counted from the cell, the layer still covers the row, unless the cell cuts what goes past its
	// edges. When every cell does, only a part of the answer is seen: that of the pressed one.
	const holder = [...free, ...cells].find((cell) => getComputedStyle(cell).overflowX === "visible");
	(holder ?? pressed).prepend(layer);
	layer.dataset.pressInCell = "";
	layer.style.inset = distances(layer, row)
		.map((distance) => `${distance}px`)
		.join(" ");
}

/** How far each edge of `layer` has to move inwards to meet that of `row`, px: in the order of `inset`. */
function distances(layer: Element, row: Element): number[] {
	const from = layer.getBoundingClientRect();
	const to = row.getBoundingClientRect();
	return [to.top - from.top, from.right - to.right, from.bottom - to.bottom, to.left - from.left];
}
