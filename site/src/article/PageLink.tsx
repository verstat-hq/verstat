import { Link } from "react-router";

export interface PageLinkProps {
	/** The address of a page of the site, such as `/kit/dates/date-picker`. */
	to: string;
	children: React.ReactNode;
}

/** A link to another page of the site: to a live example of a text, or to a neighboring topic. */
export function PageLink({ to, children }: PageLinkProps): React.ReactElement {
	return (
		<Link
			to={to}
			className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:underline"
		>
			{children}
		</Link>
	);
}
