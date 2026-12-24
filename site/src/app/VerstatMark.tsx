import type { SVGProps } from "react";

/**
 * The mark of Verstat, a table on the letter V: docs/decisions/0057-logo.md.
 *
 * One color: `Logo` gives it `currentColor` and draws the plate itself. Decorative: `Logo` writes the
 * name as text beside it, so the mark is hidden from screen readers.
 *
 * The geometry is that of `public/favicon.svg`: a change of the mark changes both files.
 */
export function VerstatMark(props: SVGProps<SVGSVGElement>): React.ReactElement {
	return (
		<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" {...props}>
			<path d="M5 8H27V11H5Z" />
			<path d="M6 13H10.6L16 20.53L21.4 13H26L18.3 25H13.7Z" />
		</svg>
	);
}
