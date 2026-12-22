/** One component of choice on the stand of `Count`: its name, and itself with the numbers of its options. */
export function CountExample({
	title,
	children,
}: {
	title: string;
	children: React.ReactNode;
}): React.ReactElement {
	return (
		<div className="flex flex-col gap-2">
			<h4 className="text-sm font-semibold text-on-surface-variant">{title}</h4>
			{children}
		</div>
	);
}
