import { InlineText } from "./InlineText";

/** A paragraph of a page of text. Names from code stand in backticks right in the string of the dictionary. */
export function Prose({ text }: { text: string }): React.ReactElement {
	return (
		<p className="text-on-surface leading-relaxed">
			<InlineText text={text} />
		</p>
	);
}
