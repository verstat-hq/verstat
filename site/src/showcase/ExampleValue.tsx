export interface ExampleValueProps {
	/** The name of the value, as in code: `checked`, `value`, `month`. Not translated. */
	name: string;
	/** The value itself, shown as code would write it. */
	value: unknown;
}

/** The value under an example: what the component gave out at this moment. */
export function ExampleValue({ name, value }: ExampleValueProps): React.ReactElement {
	const isEmpty = value === undefined || value === null;

	return (
		<div className="px-3 py-2 rounded-control bg-surface-container text-xs font-mono text-on-surface-variant">
			<span className="text-on-surface-variant/60 mr-1.5">{name}:</span>
			<span className={isEmpty ? "text-on-surface-variant/40 italic" : "text-primary font-bold"}>
				{value === undefined ? "undefined" : JSON.stringify(value)}
			</span>
		</div>
	);
}
