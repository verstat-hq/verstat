export interface ExternalLinkProps {
	/** The address outside the site, such as a document of the framework at the tag of the release. */
	href: string;
	children: React.ReactNode;
}

/** A link out of the site, to the framework's repository: it opens in a new tab. */
export function ExternalLink({ href, children }: ExternalLinkProps): React.ReactElement {
	return (
		<a
			href={href}
			target="_blank"
			rel="noreferrer"
			className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:underline"
		>
			{children}
		</a>
	);
}
