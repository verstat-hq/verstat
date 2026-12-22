import { cn } from "@verstat/ui";

export interface DemoStackProps {
	/** In the rail of the side panel: the parts stand in the middle of its width. */
	centered?: boolean;
	children: React.ReactNode;
}

/** The parts an application puts into one slot of the shell, one under another. */
export function DemoStack({ centered = false, children }: DemoStackProps): React.ReactElement {
	return <div className={cn("flex flex-col gap-2", centered && "items-center")}>{children}</div>;
}
