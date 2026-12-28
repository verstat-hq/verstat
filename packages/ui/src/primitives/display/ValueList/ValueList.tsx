import { createContext, forwardRef, useContext } from "react";
import { cn } from "../../../utils/cn.js";

/* ================================
 * Types
 * ================================ */

export type ValueListDensity = "standard" | "compact";

export interface ValueListProps extends React.HTMLAttributes<HTMLDListElement> {
	/**
	 * `standard` is for a preview and for the page of a record. `compact` is for a card in a list: the
	 * lines stand closer, a long label is cut off, and each line has a known height, `COMPACT_VALUE_LIST`.
	 */
	density?: ValueListDensity;
}

export interface ValueRowProps {
	label: string;
	children: React.ReactNode;
}

/**
 * The sizes of a compact list, px: the height of a line, of a label and of a value alike, and the gap
 * between the rows. A virtual list has to know the height of a card before the card is drawn.
 */
export const COMPACT_VALUE_LIST = { line: 20, gap: 4 } as const;

const DensityContext = createContext<ValueListDensity>("standard");

const COMPACT_ROW_STYLE = { lineHeight: `${COMPACT_VALUE_LIST.line}px` } as const;

/* ================================
 * The list and its row
 * ================================ */

/**
 * ValueList — names and their values, in two columns: a set of attributes in a preview, or the fields of
 * a record in a card.
 *
 * The grid is **here and not in a row,** because to stand under one another is a matter of the list:
 * rows that each decide for themselves where a value begins have a ragged edge.
 *
 * The names are as wide as they need, and the values take the rest and are pressed to the right. So a
 * pair is read along its line, and the panel is used in its whole width.
 *
 * It answers "what is written in the record", and not "what does a person come here for": a preview is
 * built around their questions, and this list is one of its parts.
 *
 * @example
 * <ValueList>
 *   <ValueRow label="Number">R-1024</ValueRow>
 *   <ValueRow label="Client">Anna Koval</ValueRow>
 * </ValueList>
 */
export const ValueList = forwardRef<HTMLDListElement, ValueListProps>(
	({ density = "standard", className, style, children, ...props }, ref) => {
		const isCompact = density === "compact";
		return (
			<dl
				ref={ref}
				// A class with a comma in it, `minmax(0,max-content)`, isn't built by Tailwind, and the grid
				// would fall into one column with no error.
				className={cn(
					"grid gap-x-4",
					isCompact
						? "grid-cols-[fit-content(40%)_1fr] items-start"
						: "grid-cols-[auto_1fr] items-baseline gap-y-2.5",
					className,
				)}
				style={isCompact ? { rowGap: COMPACT_VALUE_LIST.gap, ...style } : style}
				{...props}
			>
				<DensityContext.Provider value={density}>{children}</DensityContext.Provider>
			</dl>
		);
	},
);

ValueList.displayName = "ValueList";

/**
 * A pair of a name and a value, one line of `ValueList`.
 *
 * **It has no `ref` and no props of an element, on purpose.** It has no root element: it gives two cells
 * of the grid of the list, and a wrapper around them would be one cell.
 */
export function ValueRow({ label, children }: ValueRowProps): React.ReactElement {
	const isCompact = useContext(DensityContext) === "compact";
	const style = isCompact ? COMPACT_ROW_STYLE : undefined;
	return (
		<>
			<dt
				className={cn("text-caption text-on-surface-variant", isCompact && "truncate")}
				style={style}
			>
				{label}
			</dt>
			<dd className="min-w-0 text-right text-body text-on-surface tabular-nums" style={style}>
				{children}
			</dd>
		</>
	);
}
