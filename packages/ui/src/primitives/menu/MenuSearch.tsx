import { Search } from "lucide-react";

interface MenuSearchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
	/** What is searched: the placeholder and the name for a screen reader at once. */
	label: string;
}

/**
 * The line of search over the rows of a menu: a field sunk into the panel, whose place doesn't scroll
 * away with them. Inner, not exported.
 */
export function MenuSearch({ label, ...props }: MenuSearchProps): React.ReactElement {
	return (
		<div className="shrink-0 px-1 pt-1">
			<div className="relative flex items-center">
				<Search
					className="pointer-events-none absolute left-2.5 size-4 text-on-surface-variant"
					aria-hidden="true"
				/>
				<input
					type="text"
					placeholder={label}
					aria-label={label}
					className="h-control w-full rounded-control bg-raised-hover pr-2.5 pl-8.5 text-body text-on-surface placeholder:text-on-surface-variant"
					{...props}
				/>
			</div>
		</div>
	);
}
