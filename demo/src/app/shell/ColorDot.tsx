import { cn } from "@verstat/ui";

/** The color a person has picked for a master: data, so it comes as a style and not as a role. */
export function ColorDot({
	color,
	className,
}: {
	color?: string;
	className?: string;
}): React.ReactElement {
	return (
		<span
			aria-hidden="true"
			className={cn("size-2.5 shrink-0 rounded-pill", className)}
			style={{ backgroundColor: color }}
		/>
	);
}
