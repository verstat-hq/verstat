import { forwardRef } from "react";
import { cn } from "../../../utils/cn.js";

export type LoadingBarProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children">;

/**
 * What is shown is being read again: a line at the top of it, which comes after 200 ms, while the
 * records stay as they are. `Table` and `VirtualList` draw it themselves by `loading`. It is hidden
 * from a screen reader: what is read again says so by its own `aria-busy`.
 */
export const LoadingBar = forwardRef<HTMLDivElement, LoadingBarProps>(
	({ className, ...props }, ref) => (
		<div
			ref={ref}
			aria-hidden="true"
			data-loading-bar=""
			className={cn("h-0.5 w-full overflow-hidden bg-primary/18", className)}
			{...props}
		>
			<div className="h-full w-1/3 rounded-pill bg-primary" />
		</div>
	),
);

LoadingBar.displayName = "LoadingBar";
