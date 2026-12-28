import { forwardRef, useId } from "react";
import { cn } from "../../../utils/cn.js";

export interface SettingsRowProps
	extends Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "children"> {
	/** What is set: a noun, such as "Password". */
	title: string;
	/** How it is set now, or what a change does. */
	description?: React.ReactNode;
	/** What can be done about it, at the right: a button, a switch, a select, a badge. */
	action?: React.ReactNode;
}

/**
 * SettingsRow — one setting: its name, a line about it, and what can be done, at the right. Where there
 * is no room for both, as with a long label on a phone, the action goes under the words.
 */
export const SettingsRow = forwardRef<HTMLDivElement, SettingsRowProps>(
	({ title, description, action, className, ...props }, ref) => {
		const titleId = useId();

		return (
			// A group with a name: a screen reader says what "Change" changes.
			// biome-ignore lint/a11y/useSemanticElements: a fieldset is for the fields of a form
			<div
				ref={ref}
				role="group"
				aria-labelledby={titleId}
				className={cn("flex flex-wrap items-center gap-x-4 gap-y-2", className)}
				{...props}
			>
				<div className="min-w-0 flex-1 basis-40">
					<p id={titleId} className="wrap-anywhere text-body text-on-surface">
						{title}
					</p>
					{description && (
						<div className="wrap-anywhere text-caption text-on-surface-variant">{description}</div>
					)}
				</div>
				{/* A switch has paddings of its own, for its light under the pointer: its track stands at
				    the edge, as the buttons do. */}
				{action && <div className="max-w-full has-[[role=switch]]:-mr-1.5">{action}</div>}
			</div>
		);
	},
);

SettingsRow.displayName = "SettingsRow";
