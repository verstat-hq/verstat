import { cn } from "../../../utils/cn.js";
import { Button } from "../../actions/Button/index.js";
import type { ConfirmTone } from "./confirm-types.js";

interface ConfirmActionsProps {
	confirmLabel: string;
	cancelLabel: string;
	tone: ConfirmTone;
	onConfirm: () => void;
	onCancel: () => void;
}

/**
 * The pair of buttons of a question. A file of its own, not `primaryAction`/`secondaryAction`
 * of an overlay, for one reason: their footer paints the agreement `bg-primary`, fixed,
 * while for a destructive action the button must be red — otherwise "Delete" and "Save"
 * look the same at the moment when the cost of a mistake is highest.
 *
 * Not exported from the package: it is a detail of `ConfirmProvider`, not a component that
 * is put somewhere by hand.
 */
export function ConfirmActions({
	confirmLabel,
	cancelLabel,
	tone,
	onConfirm,
	onCancel,
}: ConfirmActionsProps): React.ReactElement {
	return (
		<div className="flex justify-end gap-2">
			<Button variant="text" onClick={onCancel}>
				{cancelLabel}
			</Button>
			<Button
				variant="filled"
				onClick={onConfirm}
				className={cn(
					tone === "danger" &&
						"bg-error text-on-error not-disabled:not-aria-disabled:hover:bg-error/90 focus-visible:outline-error",
				)}
			>
				{confirmLabel}
			</Button>
		</div>
	);
}
