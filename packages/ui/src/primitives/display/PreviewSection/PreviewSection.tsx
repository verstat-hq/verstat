import { forwardRef } from "react";
import { cn } from "../../../utils/cn.js";

export interface PreviewSectionProps extends React.HTMLAttributes<HTMLElement> {
	/** The title of the section. It overrides the native `title`: a tooltip has nothing to do here. */
	title?: string;
}

/**
 * A section of a preview: a title and the content.
 *
 * **The section gives the frame; the content is reused on its own.** The title
 * belongs to the look of the preview — its spacing and typography — so what is
 * taken out for reuse is not the whole section but the block inside it. The same
 * block then also goes into a tab of an editing form, where the panel of the tab
 * gives the frame.
 *
 * Such a block — a list of child records, say — takes the id of its parent, lives
 * on its own, gives out only the fact that something changed, and a `bare` prop
 * takes off its own frame. It has one rule: **the block doesn't know where it
 * stands**.
 *
 * An empty section is not drawn: a section without content is a title over
 * emptiness, the same case as a `FormSection` whose fields are all hidden.
 */
export const PreviewSection = forwardRef<HTMLElement, PreviewSectionProps>(
	({ title, className, children, ...props }, ref) => (
		<section
			ref={ref}
			className={cn("[&:not(:has([data-preview-body]>*))]:hidden", className)}
			{...props}
		>
			{title && <h3 className="font-title text-card-title text-on-surface pb-2">{title}</h3>}
			<div data-preview-body>{children}</div>
		</section>
	),
);

PreviewSection.displayName = "PreviewSection";
