import type {
	DeviceType,
	EnvironmentState,
	Hand,
	LayoutMode,
	OperatingSystem,
	Orientation,
} from "./types.js";

/**
 * The orientation of the window.
 */
export function detectOrientation(width: number, height: number): Orientation {
	return width >= height ? "landscape" : "portrait";
}

/**
 * An iPad on iPadOS 13 and later, which presents itself as a Macintosh in its user agent.
 */
export function detectIsIPad(
	navigatorObj?: Pick<Navigator, "platform" | "maxTouchPoints"> | null,
): boolean {
	if (!navigatorObj) return false;
	const platform = navigatorObj.platform || "";
	const maxTouchPoints = navigatorObj.maxTouchPoints || 0;

	// An iPad on iPadOS 13 and later gives the platform 'MacIntel', but has maxTouchPoints > 1.
	return platform === "MacIntel" && maxTouchPoints > 1;
}

/**
 * The operating system, by the user agent, the platform and the number of touch points.
 */
export function detectOS(userAgent = "", platform = "", maxTouchPoints = 0): OperatingSystem {
	const ua = userAgent.toLowerCase();
	const plat = platform.toLowerCase();

	if (
		/ipad|iphone|ipod/.test(ua) ||
		(plat.includes("macintel") && detectIsIPad({ platform, maxTouchPoints }))
	) {
		return "ios";
	}
	if (/android/.test(ua)) return "android";
	if (/mac/.test(plat) || /macintosh|mac os x/.test(ua)) return "mac";
	if (/win/.test(plat) || /windows/.test(ua)) return "windows";
	if (/linux/.test(plat) || /linux/.test(ua)) return "linux";

	return "unknown";
}

/**
 * The type of the device: mobile, tablet or desktop.
 */
export function detectDevice(userAgent = "", width = 1024, maxTouchPoints = 0): DeviceType {
	const ua = userAgent.toLowerCase();

	// 1. An iPad.
	if (
		detectIsIPad({ platform: userAgent.includes("Macintosh") ? "MacIntel" : "", maxTouchPoints })
	) {
		return "tablet";
	}

	// 2. A phone that the user agent names.
	if (/iphone|ipod|android.*mobile|windows phone|blackberry|opera mini/i.test(ua)) {
		return "mobile";
	}

	// 3. A tablet that the user agent names.
	if (/ipad|android(?!.*mobile)|kindle|playbook|silk/i.test(ua)) {
		return "tablet";
	}

	// 4. Otherwise, by touch and the width of the screen.
	if (maxTouchPoints > 0) {
		if (width < 768) return "mobile";
		if (width <= 1180) return "tablet";
	}

	if (width < 768) return "mobile";

	return "desktop";
}

/**
 * The main rule of the layout mode of the navigation (`layoutMode`):
 * - a phone → always 'mobile';
 * - a tablet (an iPad) → 'mobile' in portrait, 'desktop' in landscape;
 * - a desktop → 'desktop', and 'mobile' in a window narrower than 768 px.
 */
export function calculateLayoutMode(
	deviceType: DeviceType,
	orientation: Orientation,
	width: number,
): LayoutMode {
	if (deviceType === "mobile") {
		return "mobile";
	}

	if (deviceType === "tablet") {
		return orientation === "portrait" ? "mobile" : "desktop";
	}

	if (width < 768) {
		return "mobile";
	}

	return "desktop";
}

/**
 * What presses, a finger or a mouse, by which the styles take the sizes of controls. Not the layout:
 * a tablet on its side has the layout of a desktop, and is pressed by a finger. A desktop in a window
 * as narrow as a phone's has the layout of a phone, and its sizes go with it.
 */
export function detectHand(deviceType: DeviceType, layoutMode: LayoutMode): Hand {
	return deviceType === "desktop" && layoutMode === "desktop" ? "mouse" : "finger";
}

/**
 * The whole state of the environment at this moment, read safely: without a window it gives the
 * defaults.
 */
export function detectEnvironmentState(winObj?: Window | null): EnvironmentState {
	const win = winObj || (typeof window !== "undefined" ? window : null);

	const width = win ? win.innerWidth : 1024;
	const height = win ? win.innerHeight : 768;
	const orientation = detectOrientation(width, height);

	const userAgent = win?.navigator?.userAgent || "";
	const platform = win?.navigator?.platform || "";
	const maxTouchPoints = win?.navigator?.maxTouchPoints || 0;

	const isIPad = detectIsIPad(win?.navigator);
	const os = detectOS(userAgent, platform, maxTouchPoints);
	const deviceType = detectDevice(userAgent, width, maxTouchPoints);

	const hasTouch = win ? "ontouchstart" in win || maxTouchPoints > 0 : false;

	const pointerCoarse = win?.matchMedia ? win.matchMedia("(pointer: coarse)").matches : hasTouch;

	const canHover = win?.matchMedia ? win.matchMedia("(hover: hover)").matches : !hasTouch;

	const isStandalone = win?.matchMedia
		? win.matchMedia("(display-mode: standalone)").matches ||
			Boolean((win.navigator as unknown as { standalone?: boolean })?.standalone)
		: false;

	const layoutMode = calculateLayoutMode(deviceType, orientation, width);

	return {
		viewport: {
			width,
			height,
			orientation,
		},
		device: {
			type: deviceType,
			os,
			isIPad,
		},
		capabilities: {
			hasTouch,
			pointer: pointerCoarse ? "coarse" : "fine",
			canHover,
		},
		app: {
			isStandalone,
		},
		layoutMode,
	};
}
