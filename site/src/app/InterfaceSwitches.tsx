import { cn, LanguageToggle, ThemeToggle } from "@verstat/ui";

export interface InterfaceSwitchesProps {
	/** In a column, as the rail of the side panel has room for: in a row otherwise. */
	column?: boolean;
}

/**
 * The switches of the theme and the language of the site, the kit's own, as icons. The shell draws
 * none: the site puts these into its slots, and so do the stands of the shell.
 */
export function InterfaceSwitches({ column = false }: InterfaceSwitchesProps): React.ReactElement {
	return (
		<div className={cn("flex gap-1.5", column ? "flex-col items-center" : "items-center")}>
			<ThemeToggle variant="icon" />
			<LanguageToggle variant="icon" />
		</div>
	);
}
