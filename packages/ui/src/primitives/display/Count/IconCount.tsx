import { cn } from "../../../utils/cn.js";

interface IconCountProps {
	/** `signal` calls to look, and is red in both themes; `count` only counts, in the main color. */
	tone?: "count" | "signal";
	/** Where it stands over its icon. */
	className?: string;
	children: React.ReactNode;
}

/**
 * A number on an icon: a plate, since there is no name to stand by. The place it lies in has to be
 * `relative`. Inner, not exported.
 */
export function IconCount({
	tone = "count",
	className,
	children,
}: IconCountProps): React.ReactElement {
	return (
		<span
			className={cn(
				"pointer-events-none flex h-4.5 min-w-4.5 items-center justify-center rounded-compact px-1 text-counter",
				tone === "signal" ? "bg-signal text-on-signal" : "bg-primary text-on-primary",
				className,
			)}
		>
			{children}
		</span>
	);
}
