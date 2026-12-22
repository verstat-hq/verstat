/** A section of a page of text: its heading and what is under it. */
export function ArticleSection({
	title,
	children,
}: {
	title: string;
	children: React.ReactNode;
}): React.ReactElement {
	return (
		<section className="space-y-3">
			<h3 className="font-semibold text-lg text-on-surface">{title}</h3>
			{children}
		</section>
	);
}
