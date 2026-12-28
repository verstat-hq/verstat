import { cn } from "@verstat/ui";
import { forwardRef } from "react";

export interface ValueListProps extends React.HTMLAttributes<HTMLDListElement> {}

/**
 * A list of values: a grid of two columns, the labels and the values.
 *
 * The grid is **here and not in a line,** because to stand under one another is a matter of the list:
 * lines that each decide for themselves where a value begins have a ragged edge.
 *
 * The labels are as wide as they need, and the values take the rest and are pressed to the right. So
 * a pair is read along its line, and the panel is used in its whole width.
 *
 * A value of a class with a comma in it, `minmax(0,max-content)`, isn't built by Tailwind, and the
 * grid would fall into one column with no error.
 */
export const ValueList = forwardRef<HTMLDListElement, ValueListProps>(
	({ className, children, ...props }, ref) => (
		<dl
			ref={ref}
			className={cn("grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 items-baseline", className)}
			{...props}
		>
			{children}
		</dl>
	),
);

ValueList.displayName = "ValueList";
