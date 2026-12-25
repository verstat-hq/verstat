---
type: decision
description: The environment of the device — the window and its orientation, the type of the device, its system and its input, whether the application runs installed, and the layout mode that follows from them — is detected in one place, the module environment of the kit, in two layers, plain detectors without React and EnvironmentProvider with useEnvironment and useLayoutMode over them; a phone is always mobile, a tablet is mobile in portrait and desktop in landscape, and a desktop is mobile below 768 px, the one rule of a phone for the shell, for every component of the kit and for its styles, which read it from the root of the document, with the hand beside it, a finger or a mouse, by which the sizes of the controls go. Read before making a screen or a component depend on the device, its orientation or the width of the window, or changing how the device is detected.
status: accepted
date: 2026-07-21
related: [docs/decisions/0031-code-in-layers.md, docs/decisions/0043-package-boundaries.md, docs/package-boundaries.md, packages/ui/docs/environment.md, packages/ui/docs/components/app-shell.md]
---

# 0047. The environment of the device has one source, and the layout mode follows the type of the device and its orientation

## Context

The navigation of an application has two layouts: a bottom navigation on a phone, and a side panel on a wide screen ([0046](0046-navigation.md)). Which of them to draw depends on the type of the device and on its orientation: an iPad in portrait takes the layout of a phone, and in landscape that of a desktop.

In the repository the framework came from, a product had a client application and an administrative one. Both had to detect the environment, know whether there is a touch screen and switch the layout, and so did the components of the kit itself.

## Options

The record of the repository the framework came from listed no options; these follow from its context and its reasons.

### Each application detects the device itself

- Nothing shared to keep.
- The same detection is written in each application, and its rules can drift apart. The components of the kit, which need it too, can't take it from an application.

### The width of the window alone, as a breakpoint of CSS

- No code of detection: the browser answers.
- The width can't tell a tablet in portrait or a phone turned to landscape from a window of a desktop of the same width: wider than 768 px, both would get the layout of a desktop.

### One module of the environment, with React

- One place, and one import.
- The rules can't be called without React: a server or a script that only needs to know the device would bring React with it.

### Two layers: plain detectors, and a provider with hooks over them

- The rules are plain functions of a window and its navigator, without React: a test calls them without a DOM, and a server or a script without React.
- The provider keeps one state current for the whole application, and a component reads it by a hook.
- The provider follows only the window, its `resize` and `orientationchange`: a change of the input alone waits for the next change of the window.

## Decision

One source of the environment, in two layers: the detectors, and a provider over them. The applications and the components of the kit read the environment there, and don't detect the device themselves.

Both layers live in the kit, in its module `environment`, `packages/ui/src/environment/`. The root of the kit, `@verstat/ui`, exports them, and the kit has no entry of its own for them.

1. **The detectors and their types** are plain TypeScript without React, which runs without a DOM too: the parsing of the user agent, the rules of an iPad and the arithmetic of the layout mode, as functions of a window and its navigator.
   - `detectEnvironmentState(window?)` — the whole state at this moment. Without a window, as on a server, it takes a window of 1024 × 768 px: a desktop.
   - `calculateLayoutMode(deviceType, orientation, width)` — the layout mode, below.
   - `detectDevice(userAgent, width, maxTouchPoints)` — `mobile`, `tablet` or `desktop`: by the user agent first, then by touch and the width of the window, so a window of a desktop narrower than 768 px is a `mobile` device too.
   - `detectIsIPad(navigator)` — an iPad on iPadOS 13 and later, below.
   - `detectOS(userAgent, platform, maxTouchPoints)` — `ios`, `android`, `mac`, `windows`, `linux` or `unknown`.
   - `detectOrientation(width, height)` — `landscape` when the width of the window is at least its height, `portrait` otherwise.
2. **`EnvironmentProvider` and its hooks** keep the state current in React. The provider follows `resize` and `orientationchange`, detects the state again at most once a frame, through `requestAnimationFrame`, and replaces it only when the width, the height, the orientation or the layout mode changed, so that a component doesn't render at every pixel of a resize. `useEnvironment()` gives the whole state, and `useLayoutMode()` the layout mode alone; both throw outside an `EnvironmentProvider`. A touch screen is read from the whole state, `capabilities.hasTouch`: it has no hook of its own.

### The state

```ts
export type DeviceType = "mobile" | "tablet" | "desktop";
export type Orientation = "portrait" | "landscape";
export type LayoutMode = "mobile" | "desktop";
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
```

The pointer, the hover and the installed application come from the media queries of the browser — `pointer: coarse`, `hover: hover` and `display-mode: standalone`, or `navigator.standalone` — and a touch screen from `ontouchstart` or the touch points of the navigator. The size and the orientation are those of the window.

### The layout mode

- A phone is always `mobile`.
- A tablet, an iPad or one on Android, is `mobile` in portrait and `desktop` in landscape.
- A desktop is `desktop`, and `mobile` in a window narrower than 768 px.

```ts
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
```

### An iPad

On iPadOS 13 and later an iPad presents itself as a Mac: its user agent reads `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15…)`, and its platform is `MacIntel`, as a Mac's is. Only its touch points tell it apart: more than one.

```ts
export function detectIsIPad(
	navigatorObj?: Pick<Navigator, "platform" | "maxTouchPoints"> | null,
): boolean {
	if (!navigatorObj) return false;
	const platform = navigatorObj.platform || "";
	const maxTouchPoints = navigatorObj.maxTouchPoints || 0;

	// An iPad on iPadOS 13 and later gives the platform 'MacIntel', but has maxTouchPoints > 1.
	return platform === "MacIntel" && maxTouchPoints > 1;
}
```

### In an application

```tsx
import { EnvironmentProvider, useEnvironment, useLayoutMode } from "@verstat/ui";

// 1. The provider wraps the application
export function App() {
  return (
    <EnvironmentProvider>
      <MainLayout />
    </EnvironmentProvider>
  );
}

// 2. A component reads the environment
export function MainLayout() {
  const layoutMode = useLayoutMode(); // "mobile" | "desktop"
  const { capabilities } = useEnvironment();

  return (
    <div className={capabilities.hasTouch ? "touch-device" : "mouse-device"}>
      {layoutMode === "mobile" ? <MobileLayout /> : <DesktopLayout />}
    </div>
  );
}
```

How a product uses the environment, its detectors and its state: [environment](../../packages/ui/docs/environment.md).

## Consequences

- One rule of the layout mode for every application and for the whole kit (the maintainer, 2026-12-22). `AppShell` draws its navigation by `useLayoutMode()` ([AppShell](../../packages/ui/docs/components/app-shell.md)): an application gives it one structure of navigation, its workspaces, modules and tabs, and the shell lays it out for a phone or for a wide screen. The components that take another form on a phone choose it by the same mode: `Select`, `ColorPicker`, `PhoneInput`, `PickerWrapper`, `DateTimeRangePicker`, `DialogShell`, `PreviewShell` and `ConfirmProvider`, and those built on them, such as `FormShell` and the pickers. Each of them needs an `EnvironmentProvider` above it, as `useLayoutMode()` throws an error without one.
- A tablet takes the layout of a phone in portrait and that of a desktop in landscape, and a phone keeps the layout of a phone when it is turned.
- A test gives any state through `EnvironmentContext`, and so tries either layout at any width of the window: `<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode: "mobile" }}>`.
- A change of the input alone, such as a mouse plugged into a tablet, doesn't reach the state until the width, the height, the orientation or the layout mode changes.
- The detectors have no React in them, but since the move they live in the kit: a server or a script that needs one installs the kit, with React among its peers. No server of the repository the framework came from called them.
- The ways of input that the kit supports, and how its components hide the difference between a mouse and a finger: [0048](0048-input-and-gestures.md).
- So a tablet in portrait gets the navigation of a phone and these components in their form for a phone, and a window of a desktop of 768 px gets both in their form for a desktop. Until 2026-12-22 the components measured the width of the window themselves, by `useIsMobile()`, which counted 768 px or less as a phone: a tablet in portrait, wider than 768 px, got the navigation of a phone with a popover, a modal or a side drawer in place of a bottom sheet, and a window of exactly 768 px the opposite. `useIsMobile()` left the kit and its root.
- `Modal`, `BottomSheet` and `SideDrawer` show their cross by a query of the pointer of their own, `useHasPointerFine()`: it is a rule of the pointer, not of a phone.
- The styles of the kit go by the same mode (the maintainer, 2026-12-22). `EnvironmentProvider` puts it on the root of the document, `data-layout-mode`, before the browser paints, and the title of a page and the text of a field of a phone read it there instead of the width of the window ([0045](0045-design-system.md)); the root reaches the modals and the bottom sheets drawn in portals in `body` too. Until the mode is put, and without a provider, the styles take the values of a phone. Beside the mode the provider puts the hand, `data-hand`, `mouse` for a computer in the layout of a desktop and `finger` for everything else, by which the sizes of the controls go: a tablet on its side has the layout of a desktop and a finger, so the layout alone would give it the small buttons of a mouse ([0067](0067-look-of-the-kit.md)). Only the outermost provider writes the root, the first mounted of two side by side, so that a provider of a stand or of a test inside an application doesn't move the styles of its page ([the environment](../../packages/ui/docs/environment.md)).
- The variants of width of Tailwind in the markup of seven components still go by the width of the window: `sm:`, from 640 px, in `CalendarGrid`, `ColorPicker`, `DateTimePicker`, `DateTimeRangePicker`, `ErrorBoundary` and `UpdatePromptModal`; `xl:`, from 1280 px, in `DateTimeRangePicker`; and `md:`, from 768 px, in `FormSection`, which keeps one column below 768 px, so a tablet in portrait 768 px wide or more gets the two columns of `columns={2}` under the navigation of a phone.
- The same divergence was met in the repository the framework came from: a decision there on 2026-10-10 moved the frame of a collection, in the UI by model, from a threshold of width of its own to the layout mode, since on a tablet in portrait it would have stood wide inside the shell of a phone. The components of the kit kept their own measure until 2026-12-22.

## History

- 2026-07-21: made in the repository the framework came from, for the two applications of a product and the components of the kit: the state of the environment, the rule of the layout mode and that of an iPad, in two packages — the detectors and their types in a package of shared code without React, which later became the kernel of that repository, and the provider with its hooks in the kit.
- 2026-12-21: the detectors moved from the kernel into the kit with its code, as decided on 2026-12-18 ([0031](0031-code-in-layers.md)): both layers are in its module `environment`, and its root exports the detectors beside the provider and its hooks.
- 2026-12-22: moved to the framework with the kit. Its text was brought to the code: the entry `@verstat/ui/environment` that it named never existed, as the root of the kit exported the provider and its hooks; the hook `useIsTouch()` was never written, and a touch screen is `capabilities.hasTouch` of the state; the rule of an iPad has no check of `MSStream`; and where it said that the components of the kit read the environment, the consequences name those that measure the window themselves. What it said of the two applications of a product and of the files of that repository is left out.
- 2026-12-22: the maintainer decided one rule of what a phone is for the whole kit: the eight components that took another form on a phone by `useIsMobile()` choose it by the layout mode, and need the provider above them; `useIsMobile()` left the kit and its root.
- 2026-12-22: the maintainer decided that the styles of the kit take the layout mode too: the provider puts it on the root of the document, and the radius of a container of a desktop and the text of a field of a phone follow it, where they went by the width of 768 px. The styles of the kit have no query of the width left; the variants of width in the markup of seven components stay, and are named in the consequences.
- 2026-12-25: the provider puts the hand, a finger or a mouse, on the root beside the mode, and the sizes of the controls go by it, with the new look of the kit ([0067](0067-look-of-the-kit.md)). Until then a control had one height, 40 px, on every device. The radius of a container no longer differs by the layout.
