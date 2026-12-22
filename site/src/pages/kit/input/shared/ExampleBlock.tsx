export interface ExampleBlockProps {
	/** What the example shows, in one line. */
	title: string;
	children: React.ReactNode;
}

/** One example in a block of examples: its caption and the example under it. */
export function ExampleBlock({ title, children }: ExampleBlockProps): React.ReactElement {
	return (
		<div className="flex flex-col gap-2">
			<h4 className="text-sm font-semibold text-on-surface-variant">{title}</h4>
			{children}
		</div>
	);
}
