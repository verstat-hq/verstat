import { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import { cn } from "../../../utils/cn.js";

export interface ChipRowProps extends React.HTMLAttributes<HTMLDivElement> {
	/** The chips. */
	children: React.ReactNode;
}

/** The width of the fade at an edge beyond which something is hidden. */
const FADE = "2rem";

/**
 * A row of chips in one line: it doesn't wrap, it scrolls sideways.
 *
 * However many chips stand in it, the row has one height: nothing under the row
 * jumps when a new chip appears. The scrollbar is hidden; at an edge beyond which
 * something is hidden, the chips fade — that is the hint that the row goes on.
 *
 * The mouse wheel scrolls the row sideways: one line has no vertical scroll, and
 * without this, a mouse with no horizontal wheel couldn't reach the hidden chips.
 */
export const ChipRow = forwardRef<HTMLDivElement, ChipRowProps>(
	({ children, className, style, onScroll, ...props }, ref) => {
		const node = useRef<HTMLDivElement | null>(null);
		const [hidden, setHidden] = useState({ left: false, right: false });

		const measure = useCallback(() => {
			const element = node.current;
			if (!element) return;

			const left = element.scrollLeft > 1;
			const right = element.scrollLeft + element.clientWidth < element.scrollWidth - 1;
			setHidden((current) =>
				current.left === left && current.right === right ? current : { left, right },
			);
		}, []);

		// What is hidden changes not only with scrolling: also with the number of chips and the width of the row.
		// biome-ignore lint/correctness/useExhaustiveDependencies: a change of the set of chips needs a new measure
		useEffect(() => {
			measure();

			const element = node.current;
			if (!element || typeof ResizeObserver === "undefined") return;

			const observer = new ResizeObserver(measure);
			observer.observe(element);
			return () => observer.disconnect();
		}, [measure, children]);

		// The wheel scrolls sideways. The listener is not passive: otherwise the page would scroll along with the row.
		useEffect(() => {
			const element = node.current;
			if (!element) return;

			const onWheel = (event: WheelEvent): void => {
				if (element.scrollWidth <= element.clientWidth) return;
				if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

				event.preventDefault();
				element.scrollLeft += event.deltaY;
			};

			element.addEventListener("wheel", onWheel, { passive: false });
			return () => element.removeEventListener("wheel", onWheel);
		}, []);

		const mask =
			hidden.left || hidden.right
				? `linear-gradient(to right, ${hidden.left ? "transparent" : "black"}, black ${FADE}, black calc(100% - ${FADE}), ${hidden.right ? "transparent" : "black"})`
				: undefined;

		return (
			<div
				ref={(element) => {
					node.current = element;
					if (typeof ref === "function") ref(element);
					else if (ref) ref.current = element;
				}}
				onScroll={(event) => {
					measure();
					onScroll?.(event);
				}}
				className={cn(
					// The inner padding keeps room for the focus rings of the chips: a block with a
					// scroll clips everything that goes beyond it.
					"flex min-w-0 items-center gap-2 overflow-x-auto overscroll-x-contain whitespace-nowrap p-0.5",
					"[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
					className,
				)}
				style={{ maskImage: mask, WebkitMaskImage: mask, ...style }}
				{...props}
			>
				{children}
			</div>
		);
	},
);

ChipRow.displayName = "ChipRow";
