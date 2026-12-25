import { useCallback, useEffect, useRef, useState } from "react";
import { ToastRegion } from "./ToastRegion.js";
import { ToastContext } from "./toast-context.js";
import { createToastLandmarks, ToastLandmarksContext } from "./toast-place.js";
import { lifeOf, type ToastFn, type ToastItem, type ToastOptions } from "./toast-types.js";

export interface ToastProviderProps {
	/**
	 * Every toast that closes by itself shows how much of its time is left: a line at its bottom edge
	 * that shrinks. Off by default; one toast says otherwise by its own `timer`.
	 */
	timer?: boolean;
	children: React.ReactNode;
}

/** How many are on the screen at once. */
const LIMIT = 3;

/** How long one leaves, ms: `duration-quick`, and a little more, so that its last frame is seen. */
const EXIT_DURATION = 120;

/**
 * The provider of toasts: holds them for the whole application, and draws them in one place, over
 * every window.
 *
 * Stands above the shell of the application and inside the `EnvironmentProvider`. A handler shows a
 * toast by `useToast`, as it asks a question by `useConfirm`.
 */
export function ToastProvider({ timer = false, children }: ToastProviderProps): React.ReactElement {
	const [items, setItems] = useState<readonly ToastItem[]>([]);
	const [landmarks] = useState(createToastLandmarks);
	const lastId = useRef(0);
	const lastVersion = useRef(0);

	const close = useCallback((id: number): void => {
		setItems((now) => now.map((item) => (item.id === id ? { ...item, leaving: true } : item)));
	}, []);

	// One that leaves is taken away once its animation has played, unless `update` has brought it back.
	const leaving = items.filter((item) => item.leaving).map((item) => item.id);
	const leavingKey = leaving.join();
	useEffect(() => {
		if (!leavingKey) return;
		const ids = new Set(leavingKey.split(",").map(Number));
		const timeout = setTimeout(() => {
			setItems((now) => now.filter((item) => !(item.leaving && ids.has(item.id))));
		}, EXIT_DURATION);
		return () => clearTimeout(timeout);
	}, [leavingKey]);

	const toast = useCallback<ToastFn>(
		(options) => {
			const id = ++lastId.current;
			const show = (given: string | ToastOptions): void => {
				const content = typeof given === "string" ? { text: given } : given;
				const next = { ...content, id, version: ++lastVersion.current, leaving: false };
				setItems((now) =>
					now.some((item) => item.id === id)
						? now.map((item) => (item.id === id ? next : item))
						: withinLimit(
								[...now, next].sort((a, b) => a.id - b.id),
								id,
							),
				);
			};
			show(options);
			return { update: show, close: () => close(id) };
		},
		[close],
	);

	return (
		<ToastContext.Provider value={toast}>
			<ToastLandmarksContext.Provider value={landmarks}>{children}</ToastLandmarksContext.Provider>
			<ToastRegion items={items} timer={timer} landmarks={landmarks} onClose={close} />
		</ToastContext.Provider>
	);
}

/**
 * The oldest one leaves when there are too many: one that would leave by itself, if there is such, as an
 * error and a work that goes on still wait for the person. The one that has just come stays.
 */
function withinLimit(items: readonly ToastItem[], added: number): readonly ToastItem[] {
	const staying = items.filter((item) => !item.leaving);
	if (staying.length <= LIMIT) return items;
	const others = staying.filter((item) => item.id !== added);
	const oldest = others.find((item) => Number.isFinite(lifeOf(item))) ?? others[0];
	return items.map((item) => (item === oldest ? { ...item, leaving: true } : item));
}
