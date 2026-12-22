import type { SVGProps } from "react";

/**
 * The mark of Verstat, the letter V.
 *
 * One color: `Logo` gives it `currentColor` and draws the plate itself. Decorative: `Logo` writes the
 * name as text beside it, so the mark is hidden from screen readers.
 *
 * The geometry is that of `public/favicon.svg`: a change of the mark changes both files.
 */
export function VerstatMark(props: SVGProps<SVGSVGElement>): React.ReactElement {
	return (
		<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
			<path d="M4.5 6h3.7l3.8 8.4L15.8 6h3.7l-6 12h-3l-6-12Z" />
		</svg>
	);
}
