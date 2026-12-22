/** How a device goes back after a repair: an option in the sets of radio buttons of the stand. */
export interface DeliveryOption {
	id: string;
	label: string;
	description: string;
	/** How many requests have this way, for the prop `count`. */
	count: number;
}
