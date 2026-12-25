import { describe, expect, it } from "vitest";
import {
	calculateLayoutMode,
	detectDevice,
	detectHand,
	detectIsIPad,
	detectOrientation,
	detectOS,
} from "./detector.js";

describe("Environment Detector Utils", () => {
	it("detects orientation correctly", () => {
		expect(detectOrientation(1024, 768)).toBe("landscape");
		expect(detectOrientation(768, 1024)).toBe("portrait");
		expect(detectOrientation(500, 500)).toBe("landscape");
	});

	it("detects iPad on iPadOS 13+ with MacIntel platform and touch points", () => {
		expect(detectIsIPad({ platform: "MacIntel", maxTouchPoints: 5 })).toBe(true);
		expect(detectIsIPad({ platform: "MacIntel", maxTouchPoints: 0 })).toBe(false);
		expect(detectIsIPad({ platform: "Win32", maxTouchPoints: 10 })).toBe(false);
		expect(detectIsIPad(null)).toBe(false);
	});

	it("detects operating systems correctly", () => {
		expect(detectOS("Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)", "iPhone")).toBe(
			"ios",
		);
		expect(detectOS("Mozilla/5.0 (Linux; Android 13; Pixel 6)", "Linux armv8l")).toBe("android");
		expect(detectOS("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", "MacIntel")).toBe("mac");
		expect(detectOS("Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "Win32")).toBe("windows");
	});

	it("detects device types (mobile, tablet, desktop)", () => {
		expect(detectDevice("Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)", 390, 5)).toBe(
			"mobile",
		);
		expect(detectDevice("Mozilla/5.0 (iPad; CPU OS 15_0 like Mac OS X)", 834, 5)).toBe("tablet");
		expect(detectDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 1440, 0)).toBe(
			"desktop",
		);
	});

	it("calculates layoutMode based on business rules", () => {
		// 1. Mobile phone -> always 'mobile' layout
		expect(calculateLayoutMode("mobile", "portrait", 390)).toBe("mobile");
		expect(calculateLayoutMode("mobile", "landscape", 844)).toBe("mobile");

		// 2. Tablet (iPad) -> 'mobile' layout in portrait, 'desktop' layout in landscape
		expect(calculateLayoutMode("tablet", "portrait", 834)).toBe("mobile");
		expect(calculateLayoutMode("tablet", "landscape", 1194)).toBe("desktop");

		// 3. Desktop -> 'desktop' layout (or 'mobile' if narrow browser window)
		expect(calculateLayoutMode("desktop", "landscape", 1440)).toBe("desktop");
		expect(calculateLayoutMode("desktop", "portrait", 600)).toBe("mobile");
	});

	it("takes a mouse for a computer in its own layout, and a finger for everything else", () => {
		expect(detectHand("desktop", "desktop")).toBe("mouse");
		expect(detectHand("tablet", "desktop")).toBe("finger");
		expect(detectHand("tablet", "mobile")).toBe("finger");
		expect(detectHand("mobile", "mobile")).toBe("finger");
		// A narrow window of a computer shows the phone's layout, and its sizes with it.
		expect(detectHand("desktop", "mobile")).toBe("finger");
	});
});
