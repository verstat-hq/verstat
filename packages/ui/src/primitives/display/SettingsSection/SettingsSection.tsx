import { forwardRef, useId } from "react";
import { cn } from "../../../utils/cn.js";
import { Card } from "../Card/index.js";

export interface SettingsSectionProps
	extends Omit<React.HTMLAttributes<HTMLElement>, "title" | "children"> {
	/** What the settings are about. */
	title: string;
	/** A line under the title, when the title doesn't say enough. */
	description?: string;
	/** The rows, `SettingsRow`. */
	children: React.ReactNode;
}

/**
 * SettingsSection — a panel of settings: a title, and rows with a hairline between them.
 *
 * It is for what is set or looked at one thing at a time, where each row takes effect by itself or
 * opens a window. Fields that are saved together are a form: `FormSection`.
 *
 * @example
 * <SettingsSection title="Security">
 *   <SettingsRow
 *     title="Password"
 *     description="A change ends the other sign-ins"
 *     action={<Button variant="outlined" onClick={change}>Change</Button>}
 *   />
 * </SettingsSection>
 */
export const SettingsSection = forwardRef<HTMLElement, SettingsSectionProps>(
	({ title, description, className, children, ...props }, ref) => {
		const titleId = useId();

		return (
			<Card asChild padding="lg">
				<section
					ref={ref}
					aria-labelledby={titleId}
					className={cn("flex flex-col gap-4", className)}
					{...props}
				>
					<div className="flex flex-col gap-1">
						<h2 id={titleId} className="font-title text-card-title text-on-surface">
							{title}
						</h2>
						{description && <p className="text-body text-on-surface-variant">{description}</p>}
					</div>
					<div className="flex flex-col divide-y divide-outline-variant *:py-3 *:first:pt-0 *:last:pb-0">
						{children}
					</div>
				</section>
			</Card>
		);
	},
);

SettingsSection.displayName = "SettingsSection";
