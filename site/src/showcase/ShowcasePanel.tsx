import { cn } from "@verstat/ui";
import { InlineText } from "../article/InlineText";

export interface ShowcasePanelProps {
	/** The title of the block. */
	title: string;
	/** The explanation under the title. Names from code in backticks. */
	lead?: string;
	/** Classes of the area of the content: the layout of the examples inside the block. */
	className?: string;
	children: React.ReactNode;
}

/**
 * A block of examples next to a showcase: a title, an explanation and the content, in the same
 * frame as `ComponentShowcase`. For the cases that need no settings: ready combinations, a
 * comparison of variants, a whole scenario.
 */
export function ShowcasePanel({
	title,
	lead,
	className,
	children,
}: ShowcasePanelProps): React.ReactElement {
	return (
		<div className="border border-outline-variant rounded-container overflow-hidden bg-surface">
			<div className="px-5 py-3 border-b border-outline-variant bg-surface-container-low">
				<h3 className="text-lg font-semibold text-on-surface">{title}</h3>
				{lead && (
					<p className="text-sm text-on-surface-variant">
						<InlineText text={lead} />
					</p>
				)}
			</div>
			<div className={cn("p-6", className)}>{children}</div>
		</div>
	);
}
