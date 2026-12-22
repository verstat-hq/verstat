import { cn } from "@verstat/ui";
import { variableOf } from "./roles";
import { type RoleValues, valueIn } from "./theme-values";

export interface ThemePaneProps {
	/** The name of the theme, above the content. */
	label: string;
	/** The values of the roles in this theme. */
	values: RoleValues;
	className?: string;
	children: React.ReactNode;
}

/**
 * A block in the colors of one theme, whatever the theme of the page: its surface, its text and
 * its border are the values of that theme. Unread values leave the roles of the page's theme.
 */
export function ThemePane({
	label,
	values,
	className,
	children,
}: ThemePaneProps): React.ReactElement {
	return (
		<div
			className={cn(
				"min-w-0 rounded-container border border-outline-variant bg-surface p-3 text-on-surface",
				className,
			)}
			style={{
				backgroundColor: valueIn(values, variableOf("surface")),
				borderColor: valueIn(values, variableOf("outline-variant")),
				color: valueIn(values, variableOf("on-surface")),
			}}
		>
			<p
				className="mb-2 text-xs font-semibold uppercase text-on-surface-variant"
				style={{ color: valueIn(values, variableOf("on-surface-variant")) }}
			>
				{label}
			</p>
			{children}
		</div>
	);
}
