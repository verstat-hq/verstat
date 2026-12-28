import { cn, FormField, Skeleton, SkeletonGroup } from "@verstat/ui";
import { ControlKind } from "./control-kind.js";
import type { ResolvedField } from "./types.js";

/** The props of a control that change how much room it takes. */
export interface FieldSettings {
	/** The classes of the wrapper of the control: they say how wide the field is in the layout. */
	containerClassName?: string;
	/** The rows of a text area that is higher than one line. */
	minRows?: number;
	/** The counter under a text area: a limit of the length brings it by itself. */
	showCharacterCount?: boolean;
}

export interface FieldSkeletonProps {
	field: ResolvedField;
	/** The props of the control in this place, those of the attribute included. */
	settings: FieldSettings;
}

/**
 * A field whose value hasn't come yet: its own label, and a block as high as its control. Nothing moves
 * when the value comes, and an empty record can't be told for one that is being read.
 *
 * The blocks say nothing to a screen reader: there is one for each field, and the form says once that it
 * is reading.
 */
export function FieldSkeleton({ field, settings }: FieldSkeletonProps): React.ReactElement {
	const { label, helperText } = field.attribute;
	const { containerClassName, minRows = 1 } = settings;
	const isTextarea = field.control === ControlKind.Textarea;
	const hasCounter =
		isTextarea && (settings.showCharacterCount ?? Boolean(field.constraints.maxLength));

	// A switch draws its label itself, in one line with the mark, and the line is as high as the text.
	if (field.control === ControlKind.Switch) {
		return (
			<div
				className={cn(
					"flex w-full items-center justify-between gap-3 py-2.75 text-body mouse:py-1",
					containerClassName,
				)}
			>
				<span className="font-medium text-on-surface-variant">{label}</span>
				<SkeletonGroup label="">
					<Skeleton shape="block" className="-my-0.5 h-6 w-11 rounded-pill" />
				</SkeletonGroup>
			</div>
		);
	}

	return (
		<FormField
			label={label}
			required={field.required}
			helperText={helperText}
			containerClassName={containerClassName}
		>
			<SkeletonGroup label="">
				<Skeleton
					shape="block"
					// `text-body`: a row is as high as a line of the text of the field.
					className="h-control text-body"
					style={isTextarea ? { height: `calc(var(--md-control) + ${minRows - 1}lh)` } : undefined}
				/>
				{hasCounter && <div className="h-lh pt-1 box-content text-counter" />}
			</SkeletonGroup>
		</FormField>
	);
}
