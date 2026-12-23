import { cn, LanguageToggle, ThemeToggle } from "@verstat/ui";

export interface InterfaceSwitchesProps {
	/** In a column of icons, as the rail of the side panel has room for: in a row otherwise. */
	column?: boolean;
}

/**
 * The switches of the language and the theme of the site, the kit's own: in a row, the language by
 * its name, over the free width, and the theme as an icon after it. The shell draws none: the site
 * puts these into its slots, and so do the stands of the shell.
 */
export function InterfaceSwitches({ column = false }: InterfaceSwitchesProps): React.ReactElement {
	return (
		<div className={cn("flex gap-1.5", column && "flex-col items-center")}>
			<LanguageToggle
				variant={column ? "icon" : "full"}
				className={column ? undefined : "flex-1 justify-start"}
			/>
			<ThemeToggle variant="icon" />
		</div>
	);
}
