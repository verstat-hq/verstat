/**
 * The common type of an action of the overlay components (Modal, BottomSheet, FormShell).
 * Describes a button in the footer of an overlay.
 */
export interface OverlayAction {
	/** Text of the button */
	label: string;
	/** Called on a press */
	onClick: () => void;
	/** Loading state */
	loading?: boolean;
	/** Disabled */
	disabled?: boolean;
}
