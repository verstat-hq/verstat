import { Button } from "../actions/Button/index.js";
import type { OverlayAction } from "./overlay-types.js";

interface OverlayActionsProps {
	/** The filled button, the last one. */
	primary?: OverlayAction;
	/** The text button before it. */
	secondary?: OverlayAction;
}

/**
 * The buttons at the bottom of a window, a sheet and the panel of a picker: `Button`, as everywhere in
 * the kit, so that they are as high as the fields above them. Inner, not exported.
 */
export function OverlayActions({ primary, secondary }: OverlayActionsProps): React.ReactElement {
	return (
		<div className="flex flex-wrap justify-end gap-2">
			{secondary && (
				<Button
					variant="text"
					onClick={secondary.onClick}
					disabled={secondary.disabled}
					loading={secondary.loading}
				>
					{secondary.label}
				</Button>
			)}
			{primary && (
				<Button onClick={primary.onClick} disabled={primary.disabled} loading={primary.loading}>
					{primary.label}
				</Button>
			)}
		</div>
	);
}
