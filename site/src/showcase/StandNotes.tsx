import { CodeBlock } from "../article/CodeBlock";
import { ProseList } from "../article/ProseList";
import { ShowcasePanel } from "./ShowcasePanel";

export interface StandNotesProps {
	/** The title of the block. */
	title: string;
	/** The explanation under the title. */
	lead?: string;
	/** What matters to know, a sentence each; names from code in backticks. */
	notes: readonly string[];
	/** A sample of code under the list. Not translated: one for both languages. */
	code?: string;
}

/**
 * The block "what matters to know" on the page of a stand: a short list and, if needed, a sample
 * of code. For what a live component can't show: where it takes its state from, and what has to
 * stand in the application for it to work.
 */
export function StandNotes({ title, lead, notes, code }: StandNotesProps): React.ReactElement {
	return (
		<ShowcasePanel title={title} lead={lead} className="space-y-4">
			<ProseList items={notes} />
			{code && <CodeBlock code={code} />}
		</ShowcasePanel>
	);
}
