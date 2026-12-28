import { cn, type DragHandleProps, IconButton } from "@verstat/ui";
import { GripVertical, X } from "@verstat/ui/icons";

export interface OrderingRowProps {
	/** The place in the list: the priority of a key, or the level of a group. */
	number: number;
	/** What the field is called. */
	label: string;
	/** Whether it can be moved: a single line has nowhere to go, so it has no handle. */
	movable: boolean;
	/** The line is being dragged now. */
	dragging: boolean;
	rowRef: (element: HTMLElement | null) => void;
	/** For keeping the focus when a line is removed, `useKeptFocus`. */
	onFocus: () => void;
	onBlur: () => void;
	handleProps: DragHandleProps;
	/** The accessible name of the handle: what is dragged. */
	handleLabel: string;
	/** The accessible name of the button that removes the line. */
	removeLabel: string;
	onRemove: () => void;
	/** What stands under the line: the choice of a direction or of a mode. */
	children?: React.ReactNode;
}

/** The button that removes a line, for keeping the focus among the lines. */
export const removeButtonOf = (row: HTMLElement): HTMLElement | null =>
	row.querySelector("[data-remove]");

/**
 * A line of the panel "Settings", a key of the sorting or a level of the grouping: a handle, a
 * number, the name, a button to remove it, and a choice of its own under them.
 *
 * **The order is changed only by the handle,** and there are no buttons with arrows: with a mouse
 * and a finger by dragging, from the keyboard by the arrows on the handle, `useDragOrder` of the
 * kit.
 *
 * **The number is quiet and the same** for the keys of the sorting and the levels of the grouping.
 * It isn't a part of the name of the line: the order is seen by the place in the list.
 */
export function OrderingRow({
	number,
	label,
	movable,
	dragging,
	rowRef,
	onFocus,
	onBlur,
	handleProps,
	handleLabel,
	removeLabel,
	onRemove,
	children,
}: OrderingRowProps): React.ReactElement {
	return (
		<li
			ref={rowRef}
			onFocus={onFocus}
			onBlur={onBlur}
			className={cn(
				"flex flex-col gap-1.5 rounded-control pb-2 transition-shadow",
				dragging && "relative z-10 bg-surface shadow-menu",
			)}
		>
			<div className="flex min-h-8 items-center gap-1">
				<IconButton
					icon={GripVertical}
					size="sm"
					variant="text"
					label={handleLabel}
					className={cn("text-on-surface-variant", !movable && "invisible")}
					{...handleProps}
				/>
				<span aria-hidden className="w-5 shrink-0 text-center text-on-surface-variant text-caption">
					{number}
				</span>
				<span className="min-w-0 flex-1 truncate font-semibold text-on-surface text-body">
					{label}
				</span>
				<IconButton
					icon={X}
					size="sm"
					variant="text"
					label={removeLabel}
					data-remove=""
					onClick={onRemove}
				/>
			</div>
			{children ? <div className="pl-14">{children}</div> : null}
		</li>
	);
}
