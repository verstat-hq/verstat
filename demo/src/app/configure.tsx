import { configureBrand, configureLanguageToggle, configurePhoneInput } from "@verstat/ui";
import type { SVGProps } from "react";

/** The mark of the workshop, a wrench in a gear, in one color: `Logo` draws the plate under it. */
export function WorkshopMark(props: SVGProps<SVGSVGElement>): React.ReactElement {
	return (
		<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" aria-hidden="true" {...props}>
			<circle cx="16" cy="16" r="9" strokeWidth="2.5" />
			<path
				d="M16 3.5v3M16 25.5v3M3.5 16h3M25.5 16h3M7.2 7.2l2.1 2.1M22.7 22.7l2.1 2.1M24.8 7.2l-2.1 2.1M9.3 22.7l-2.1 2.1"
				strokeWidth="3"
				strokeLinecap="round"
			/>
			<path
				d="M12.5 16.4l2.5 2.5 4.8-5.4"
				strokeWidth="2.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export const BRAND_NAME = "Справно";
export const STORAGE_PREFIX = "verstat-demo";

/** The brand of the workshop: its name can be changed in the settings, and the logo follows it. */
export function nameBrand(name: string): void {
	configureBrand({ name, mark: WorkshopMark, storagePrefix: STORAGE_PREFIX });
}

nameBrand(BRAND_NAME);
configurePhoneInput({ countries: ["UA", "PL", "DE", "GB"] });
configureLanguageToggle({ shortLabels: { uk: "UA" } });
