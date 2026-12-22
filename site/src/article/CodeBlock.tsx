import { cn } from "@verstat/ui";

export interface CodeBlockProps {
	/** The label above the block: what the value is. */
	label?: string;
	/** Ready text: a declaration, as it is written in code. */
	code?: string;
	/** A value, shown as JSON. `undefined` is written as a word, not as nothing. */
	value?: unknown;
	/** Classes of the area of the text, usually a limit of its height. */
	className?: string;
}

/** A value as it lies in memory: JSON with indentation. */
function textOf(value: unknown): string {
	return value === undefined ? "undefined" : JSON.stringify(value, null, 2);
}

/**
 * A block of code: an example in a text, a declaration, or a value at work.
 *
 * Code is not translated: it is one for both languages, and is written as a string in the page
 * itself.
 *
 * It looks like the value of a showcase of a component: a plate a tone denser than the page, in a
 * monospace font. A long value scrolls inside the block and doesn't widen the page.
 */
export function CodeBlock({ label, code, value, className }: CodeBlockProps): React.ReactElement {
	return (
		<div className="min-w-0">
			{label && (
				<p className="mb-2 font-semibold text-on-surface-variant text-xs uppercase tracking-wider">
					{label}
				</p>
			)}
			<pre
				className={cn(
					"overflow-auto rounded-control bg-surface-container-highest px-4 py-3 font-mono text-on-surface text-sm",
					className,
				)}
			>
				{code ?? textOf(value)}
			</pre>
		</div>
	);
}
