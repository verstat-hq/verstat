/** One logo in a row of examples: the logo itself, and under it a caption of what sets it. */
export function LogoExample({
	caption,
	children,
}: {
	caption: string;
	children: React.ReactNode;
}): React.ReactElement {
	return (
		<div className="flex flex-col items-start gap-2">
			{children}
			<span className="font-mono text-on-surface-variant text-xs">{caption}</span>
		</div>
	);
}
