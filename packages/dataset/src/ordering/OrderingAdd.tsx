import { Button, cn, pressable } from "@verstat/ui";
import { Plus } from "@verstat/ui/icons";
import { useState } from "react";

export interface OrderingAddOption {
	field: string;
	label: string;
}

export interface OrderingAddProps {
	/** The label of the button: "Add field", "Add level". */
	label: string;
	/** The accessible name of the list of the fields. */
	listLabel: string;
	/** The fields that aren't in the list yet. Empty, there is no button: there is nothing to add. */
	options: readonly OrderingAddOption[];
	onAdd: (field: string) => void;
}

/**
 * "Add field" and "Add level": a button that opens a list of the fields that aren't chosen in the
 * section yet. A choice adds the field to the end, and folds the list.
 */
export function OrderingAdd({
	label,
	listLabel,
	options,
	onAdd,
}: OrderingAddProps): React.ReactElement | null {
	const [open, setOpen] = useState(false);

	if (options.length === 0) return null;

	return (
		<>
			<Button
				variant="text"
				size="sm"
				className="self-start"
				icon={<Plus aria-hidden className="h-4 w-4" />}
				aria-expanded={open}
				onClick={() => setOpen((current) => !current)}
			>
				{label}
			</Button>
			{open && (
				<ul
					aria-label={listLabel}
					className="flex flex-col gap-px rounded-control border border-outline-variant bg-surface p-1"
				>
					{options.map((option) => (
						<li key={option.field}>
							<button
								type="button"
								onClick={() => {
									onAdd(option.field);
									setOpen(false);
								}}
								className={cn(
									"flex min-h-control w-full items-center rounded-control px-2.5 py-1.5 text-left text-on-surface text-body",
									"transition-colors hover:bg-surface-hover",
								)}
								{...pressable("item")}
							>
								{option.label}
							</button>
						</li>
					))}
				</ul>
			)}
		</>
	);
}
