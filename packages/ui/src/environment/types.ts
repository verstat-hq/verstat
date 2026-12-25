export type DeviceType = "mobile" | "tablet" | "desktop";
export type Orientation = "portrait" | "landscape";
export type LayoutMode = "mobile" | "desktop";
/** What presses: a control is higher under a finger than under a mouse. */
export type Hand = "finger" | "mouse";
export type OperatingSystem = "ios" | "android" | "mac" | "windows" | "linux" | "unknown";

export interface EnvironmentState {
	/** The size and the orientation of the viewport. */
	viewport: {
		width: number;
		height: number;
		orientation: Orientation;
	};

	/** What kind of device it is. */
	device: {
		type: DeviceType;
		os: OperatingSystem;
		isIPad: boolean;
	};

	/** What the hardware and the input can do. */
	capabilities: {
		/** A touch screen. */
		hasTouch: boolean;
		/** The main kind of pointer: coarse (a finger) or fine (a mouse, a stylus). */
		pointer: "coarse" | "fine";
		/** A real hover, which doesn't leave styles "stuck". */
		canHover: boolean;
	};

	/** How the application runs. */
	app: {
		/** Whether the application runs installed, as a PWA (standalone). */
		isStandalone: boolean;
	};

	/** The layout mode of the navigation that follows from the rest. */
	layoutMode: LayoutMode;
}
