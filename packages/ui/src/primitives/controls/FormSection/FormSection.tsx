import { useTranslation } from "@verstat/i18n";
import { ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { pressable } from "../../../press/index.js";
import { cn } from "../../../utils/cn.js";

/* ================================
 * Types
 * ================================ */

export interface FormSectionProps {
	/** The title of the section */
	title?: string;
	/** The description of the section */
	description?: string;
	/**
	 * The number of columns on a desktop.
	 * Always 1 column on a phone.
	 * @default 1
	 */
	columns?: 1 | 2;
	/**
	 * The section collapses: the title becomes a toggle, and the fields hide behind it together
	 * with the counter "N more".
	 *
	 * What for: a card may have three required fields and a dozen rare ones, and a long form puts
	 * off whoever is in a hurry. What is collapsed doesn't vanish — it stays mounted and takes part
	 * in the submission and the validation.
	 */
	collapsible?: boolean;
	/**
	 * Whether the section is open at first. Makes sense only with `collapsible`.
	 * @default false
	 */
	defaultOpen?: boolean;
	/** Extra CSS classes of the root container */
	className?: string;
	/** The content (the fields of the form) */
	children: React.ReactNode;
}

/* ================================
 * The FormSection component
 * ================================ */

/**
 * FormSection — a section that groups the fields of a form.
 *
 * Gives:
 * - the title and the description of the section
 * - a CSS Grid (`columns` → 1 or 2 columns on a desktop, always 1 on a phone)
 * - `FormSection.FullWidth` for the fields that take the full width of a grid of 2 columns
 * - collapsing by `collapsible`, with a counter of the hidden fields
 *
 * @example
 * <FormSection title="Contacts" columns={2}>
 *   <FormField label="Phone"><Input /></FormField>
 *   <FormField label="Email"><Input /></FormField>
 *   <FormSection.FullWidth>
 *     <FormField label="Address"><Textarea /></FormField>
 *   </FormSection.FullWidth>
 * </FormSection>
 *
 * @example A collapsed section of rare fields
 * <FormSection title="More details" collapsible columns={2}>
 *   <FormField label="Middle name"><Input /></FormField>
 * </FormSection>
 */
export function FormSection({
	title,
	description,
	columns = 1,
	collapsible = false,
	defaultOpen = false,
	className,
	children,
}: FormSectionProps): React.ReactElement {
	const { t } = useTranslation("ui");
	const fieldsRef = useRef<HTMLDivElement>(null);
	const count = useRenderedFieldCount(fieldsRef);

	const grid = (
		<div
			ref={fieldsRef}
			data-form-fields
			className={cn("grid gap-4 grid-cols-1", columns === 2 && "md:grid-cols-2")}
		>
			{children}
		</div>
	);

	const heading = (title || description) && (
		<div className="flex flex-col gap-1">
			{title && <h3 className="font-title text-card-title text-on-surface">{title}</h3>}
			{description && <p className="text-body text-on-surface-variant">{description}</p>}
		</div>
	);

	if (collapsible) {
		return (
			<details
				open={defaultOpen}
				className={cn(
					"group rounded-container border border-outline-variant",
					// An empty section is not drawn — the rule and the reason are those of the open
					// section below. A condition on the counter can't do it: without drawing the
					// section, we wouldn't create the DOM it counts by, either — the counter would
					// stay zero for ever. `details` hides its content to the eye but keeps it in the
					// DOM, so `:has` works here too.
					"[&:not(:has([data-form-fields]>:not(:empty)))]:hidden",
					className,
				)}
			>
				<summary
					{...pressable("item")}
					className={cn(
						"flex min-h-control-lg list-none items-center gap-2 rounded-[inherit] px-3.5 py-2",
						"select-none font-semibold text-body text-on-surface transition-colors hover:bg-surface-hover",
					)}
				>
					{/* The arrow is decoration, not meaning: `details` itself announces the state. */}
					<ChevronRight
						aria-hidden="true"
						className="size-4 shrink-0 text-on-surface-variant transition-transform duration-near ease-enter group-open:rotate-90"
					/>
					{title}
					<span className="ml-auto shrink-0 font-normal text-caption text-on-surface-variant">
						{t("formSection.hiddenCount", { count })}
					</span>
				</summary>

				<div className="flex flex-col gap-4 px-3.5 pt-1 pb-3.5">
					{description && <p className="text-body text-on-surface-variant">{description}</p>}
					{grid}
				</div>
			</details>
		);
	}

	return (
		<section
			className={cn(
				"flex flex-col gap-4",
				// A section without a single visible field is not drawn — its title included.
				//
				// Hidden fields are normal here: a field of a form may draw nothing, such as one the
				// form doesn't ask for when a record is created, and a whole section may be left
				// empty — what remained was a title over emptiness. The section can't know it in
				// advance: each field decides at the moment it is drawn.
				//
				// So the check is in the same spirit as `empty:hidden` of `FullWidth` — by what was
				// drawn, not by intent. It looks strictly inside the grid (`data-form-fields`),
				// otherwise a title that isn't empty would justify the section by itself.
				// `:not(:empty)` sifts out a `FullWidth` wrapper whose field hid itself: a control
				// itself is never empty — it has a label.
				"[&:not(:has([data-form-fields]>:not(:empty)))]:hidden",
				className,
			)}
		>
			{heading}
			{grid}
		</section>
	);
}

/**
 * How many fields the section actually drew.
 *
 * Counted by the DOM, not by `children`, because each field decides by itself, at the moment it
 * is drawn, whether to draw anything: a field a form doesn't ask for when a record is created
 * stays silent. The section doesn't know it in advance — exactly the reason the empty open
 * section hides itself by CSS `:has`, not by a condition.
 *
 * A recount on every render, written only when it changes: an observer here would be heavier
 * than the task itself — the set of fields changes together with a render, not past it.
 */
function useRenderedFieldCount(ref: React.RefObject<HTMLDivElement | null>): number {
	const [count, setCount] = useState(0);

	useEffect(() => {
		const rendered = ref.current
			? [...ref.current.children].filter((child) => child.innerHTML !== "").length
			: 0;

		setCount((prev) => (prev === rendered ? prev : rendered));
	});

	return count;
}

FormSection.displayName = "FormSection";

/* ================================
 * The FullWidth subcomponent
 * ================================ */

export interface FullWidthProps {
	/** The content that takes the full width */
	children: React.ReactNode;
}

/**
 * FormSection.FullWidth — a wrapper for the elements that take the full width of a grid of
 * 2 columns.
 *
 * @example
 * <FormSection columns={2}>
 *   <FormField label="First name"><Input /></FormField>
 *   <FormField label="Last name"><Input /></FormField>
 *   <FormSection.FullWidth>
 *     <FormField label="Address"><Textarea /></FormField>
 *   </FormSection.FullWidth>
 * </FormSection>
 */
export function FullWidth({ children }: FullWidthProps): React.ReactElement {
	// `empty:hidden` — a wrapper without content takes no row of the grid. A conditional field
	// inside (such as one a form doesn't ask for when a record is created) decides by itself
	// whether to draw, and the wrapper can't know it in advance: without the rule, an empty cell
	// of the full width would be left of it — a hole in the grid.
	return <div className="col-span-full empty:hidden">{children}</div>;
}

FullWidth.displayName = "FormSection.FullWidth";

FormSection.FullWidth = FullWidth;
