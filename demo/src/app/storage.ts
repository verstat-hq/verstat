/**
 * Imported before the kit. A page of a sandbox may have no storage: there the very mention of
 * `localStorage` throws, and the kit keeps the theme and the side panel in it. The demo then keeps
 * them in memory, until the page is closed.
 */
try {
	window.localStorage.getItem("probe");
} catch {
	const memory = new Map<string, string>();

	Object.defineProperty(window, "localStorage", {
		configurable: true,
		value: {
			getItem: (key: string) => memory.get(key) ?? null,
			setItem: (key: string, value: string) => void memory.set(key, String(value)),
			removeItem: (key: string) => void memory.delete(key),
			clear: () => memory.clear(),
			key: (index: number) => [...memory.keys()][index] ?? null,
			get length() {
				return memory.size;
			},
		} satisfies Storage,
	});
}
