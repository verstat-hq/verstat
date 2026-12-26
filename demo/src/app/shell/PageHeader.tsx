import { cn } from "@verstat/ui";
import { LOOK } from "../look";

export interface PageHeaderProps {
	title: string;
	summary?: React.ReactNode;
	/** The actions of the page, at the right. */
	children?: React.ReactNode;
}

/** The title of a page, a line under it, and what can be done here. */
export function PageHeader({ title, summary, children }: PageHeaderProps): React.ReactElement {
	return (
		<header className="flex flex-wrap items-center gap-x-3 gap-y-3">
			<div className="min-w-0 flex-1">
				<h1 className={LOOK.pageTitle}>{title}</h1>
				{summary && (
					<div
						title={typeof summary === "string" ? summary : undefined}
						className={cn(LOOK.body, "text-on-surface-variant md:truncate")}
					>
						{summary}
					</div>
				)}
			</div>
			{children}
		</header>
	);
}
