import { X } from "lucide-react";
import { pressable } from "../../press/index.js";
import { cn } from "../../utils/cn.js";

interface ClearButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	/** What it does, such as "Clear": it has no text of its own. */
	label: string;
}

/**
 * The cross that empties a field, one for `Input`, `Textarea`, `Select` and `ColorPicker`. Where it
 * stands, and whether `Tab` stops on it, each of them decides itself. Inner, not exported.
 *
 * Under a finger it answers around itself: the cross is 20 px, and a field has no room for a bigger one.
 */
export function ClearButton({ label, className, ...props }: ClearButtonProps): React.ReactElement {
	return (
		<button
			type="button"
			{...pressable("button")}
			title={label}
			aria-label={label}
			className={cn(
				"flex size-5 shrink-0 items-center justify-center rounded-pill transition-colors",
				"bg-surface-container-highest text-on-surface-variant hover:bg-outline-variant hover:text-on-surface",
				"before:absolute before:-inset-2 before:content-[''] mouse:before:inset-0",
				className,
			)}
			{...props}
		>
			<X className="size-3.5" aria-hidden="true" />
		</button>
	);
}
