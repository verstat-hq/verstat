import { pressable } from "@verstat/ui";

/** A button of the stand: it stands for an action of a collection, such as a new list, an edit of a record or going to a record. */
export function LabButton({
	onClick,
	children,
}: {
	onClick: () => void;
	children: React.ReactNode;
}): React.ReactElement {
	return (
		<button
			type="button"
			{...pressable("button")}
			className="rounded-control border border-outline-variant bg-surface-container-low px-2.5 py-1 hover:bg-surface-container"
			onClick={onClick}
		>
			{children}
		</button>
	);
}
