import { cn } from "../../utils/cn.js";

/** A turning circle in the color of the text: an action has started and isn't over. Inner, not exported. */
export function Spinner({ className }: { className?: string }): React.ReactElement {
	return (
		<svg
			className={cn("size-4 shrink-0 animate-spin", className)}
			xmlns="http://www.w3.org/2000/svg"
			fill="none"
			viewBox="0 0 24 24"
			aria-hidden="true"
		>
			<circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
			<path
				className="opacity-75"
				fill="currentColor"
				d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
			/>
		</svg>
	);
}
