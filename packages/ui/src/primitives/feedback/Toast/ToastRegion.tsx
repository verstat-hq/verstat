import { useTranslation } from "@verstat/i18n";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePhoneLayout } from "../../../environment/usePhoneLayout.js";
import { ToastCard } from "./ToastCard.js";
import { type ToastLandmarks, useToastPlace } from "./toast-place.js";
import type { ToastItem } from "./toast-types.js";

/** The gap between toasts, and between a toast and what it stands above, px. */
const GAP = 8;

/** The height of a toast before it is measured, px. */
const ONE_LINE = 44;

interface ToastRegionProps {
	items: readonly ToastItem[];
	/** Whether a toast that doesn't say shows the line of its time. */
	timer: boolean;
	landmarks: ToastLandmarks;
	onClose: (id: number) => void;
}

/**
 * The toasts on the screen: one place for the whole application, over every window. Inner.
 *
 * It is always there, empty too: a screen reader tells of what comes into a region it already knows,
 * and a window that hides the page from it leaves out what is `aria-live`.
 */
export function ToastRegion({
	items,
	timer,
	landmarks,
	onClose,
}: ToastRegionProps): React.ReactElement {
	const { t } = useTranslation("ui");
	const isPhone = usePhoneLayout();
	const regionRef = useRef<HTMLElement>(null);
	/** What had the focus before it came here. */
	const before = useRef<HTMLElement | null>(null);
	const [hovered, setHovered] = useState<number | null>(null);
	const [focused, setFocused] = useState<number | null>(null);
	const isHidden = usePageHidden();
	const [heights, setHeights] = useState<Readonly<Record<number, number>>>({});
	const place = useToastPlace(items.length > 0, isPhone, landmarks);

	const staying = items.filter((item) => !item.leaving);
	// By the toast, not by a flag: one that goes from under the pointer never tells that it has left.
	const isHeld = isHidden || staying.some((item) => item.id === hovered || item.id === focused);

	const onHeight = useCallback((id: number, height: number) => {
		setHeights((now) => (now[id] === height ? now : { ...now, [id]: height }));
	}, []);

	/** The focus goes back where it was before it came here. */
	const goBack = useCallback(() => {
		if (before.current?.isConnected) before.current.focus({ preventScroll: true });
		else (document.activeElement as HTMLElement | null)?.blur();
	}, []);

	// A toast that leaves by itself, or from the code, doesn't take the focus with it.
	useLayoutEffect(() => {
		const toast = document.activeElement?.closest<HTMLElement>("[data-toast]");
		if (items.some((item) => item.leaving && String(item.id) === toast?.dataset.toast)) goBack();
	}, [items, goBack]);

	useStayingOutside(regionRef);
	useToastKeys(regionRef, onClose, goBack);

	const edge = isPhone ? GAP : 16;
	return createPortal(
		<section
			ref={regionRef}
			aria-label={t("toast.region")}
			aria-live="polite"
			aria-relevant="additions text"
			className="pointer-events-none fixed z-[90]"
			style={{
				left: place.left + (isPhone ? GAP : 24),
				width: place.width - (isPhone ? 2 * GAP : 48),
				bottom:
					place.above > 0
						? place.above + GAP
						: `calc(${edge}px + env(safe-area-inset-bottom, 0px))`,
			}}
			onFocus={(event) => {
				const from = event.relatedTarget;
				if (event.currentTarget.contains(from)) return;
				before.current = from instanceof HTMLElement ? from : null;
			}}
		>
			{items.map((item) => {
				const newer = staying.filter((other) => other.id > item.id);
				return (
					<ToastCard
						key={item.id}
						item={item}
						timer={item.timer ?? timer}
						isPhone={isPhone}
						depth={newer.length}
						offset={newer.reduce((sum, other) => sum + (heights[other.id] ?? ONE_LINE) + GAP, 0)}
						stands={isHeld}
						onAct={() => {
							onClose(item.id);
							// Before the action: a window it opens remembers where the focus is, and gives it back.
							if (item.id === focused) goBack();
							item.action?.onSelect();
						}}
						onClose={() => onClose(item.id)}
						onHover={(isOver) => setHovered((now) => nowAt(now, item.id, isOver))}
						onFocus={(hasFocus) => setFocused((now) => nowAt(now, item.id, hasFocus))}
						onHeight={onHeight}
					/>
				);
			})}
		</section>,
		document.body,
	);
}

/** Which toast the pointer or the focus is at, once it has come to `id` or has left it. */
function nowAt(now: number | null, id: number, isThere: boolean): number | null {
	if (isThere) return id;
	return now === id ? null : now;
}

/** Whether the page is in a hidden tab or a minimized window. */
function usePageHidden(): boolean {
	const [isHidden, setIsHidden] = useState(() => document.hidden);
	useEffect(() => {
		const update = (): void => setIsHidden(document.hidden);
		document.addEventListener("visibilitychange", update);
		return () => document.removeEventListener("visibilitychange", update);
	}, []);
	return isHidden;
}

/**
 * A press on a toast, or the focus in it, isn't one outside of the window or the menu that is open: it
 * would close them, and a window would take the focus back.
 *
 * Radix listens to the document, and React to `body`, where the region stands: what is stopped at
 * `body` is still heard by the toasts, and no longer by the windows.
 */
function useStayingOutside(regionRef: React.RefObject<HTMLElement | null>): void {
	useEffect(() => {
		const stop = (event: Event): void => {
			const region = regionRef.current;
			const to = event instanceof FocusEvent ? event.relatedTarget : null;
			if (region?.contains(event.target as Node) || region?.contains(to as Node | null)) {
				event.stopPropagation();
			}
		};
		const events = ["pointerdown", "focusin", "focusout"];
		for (const name of events) document.body.addEventListener(name, stop);
		return () => {
			for (const name of events) document.body.removeEventListener(name, stop);
		};
	}, [regionRef]);
}

/**
 * `F6` goes to the last toast, and from there back; `Escape` closes the toast that has the focus. They
 * are caught before anything else: `Escape` would close the window under the toast as well.
 */
function useToastKeys(
	regionRef: React.RefObject<HTMLElement | null>,
	close: (id: number) => void,
	goBack: () => void,
): void {
	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent): void => {
			const region = regionRef.current;
			if (!region) return;
			const focused = document.activeElement?.closest<HTMLElement>("[data-toast]");

			if (event.key === "Escape" && focused) {
				event.preventDefault();
				event.stopPropagation();
				close(Number(focused.dataset.toast));
			} else if (event.key === "F6") {
				const last = [...region.querySelectorAll<HTMLElement>("[data-toast]:not([inert])")].at(-1);
				const button = last?.querySelector("button");
				if (!focused && !button) return;
				event.preventDefault();
				if (focused) goBack();
				else button?.focus({ preventScroll: true });
			}
		};
		window.addEventListener("keydown", onKeyDown, { capture: true });
		return () => window.removeEventListener("keydown", onKeyDown, { capture: true });
	}, [regionRef, close, goBack]);
}
