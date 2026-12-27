import type { LucideIcon } from "@verstat/ui/icons";

export interface AccountCardHeaderProps {
	icon: LucideIcon;
	title: string;
	/** The line under the title: what happens here. */
	description?: string;
}

/**
 * The header of a section of the account: an icon, a title and a line that explains it. The sections
 * that other parts of a project put on the same screen take it too, so as to stand in one row with
 * the rest.
 */
export function AccountCardHeader({
	icon: Icon,
	title,
	description,
}: AccountCardHeaderProps): React.ReactElement {
	return (
		<header className="space-y-3">
			<div className="flex items-center gap-3">
				<span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-primary-container text-on-primary-container">
					<Icon className="size-5" />
				</span>
				<h2 className="font-title text-card-title text-on-surface">{title}</h2>
			</div>
			{description && <p className="text-body text-on-surface-variant">{description}</p>}
		</header>
	);
}
