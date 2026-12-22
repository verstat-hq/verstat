---
type: layer
description: The environment of the device in the kit — the detectors of the window, its orientation, the type of the device, its system and its input, the layout mode that follows from them, the one rule of a phone by which AppShell and every component that takes another form on a phone go, and EnvironmentProvider with its hooks, which keep it current in React and which those components need above them; all exported from the root of the kit. Read before you make a screen or a component depend on the device or on the width of the window, or put the providers of an application.
---

# Environment

What the kit knows about the device it runs on: the size and the orientation of the window, the type of the device and its operating system, the kind of pointer and of input, whether the application runs installed, and the layout mode that follows from them, `mobile` or `desktop`. It is the one rule of a phone for the whole kit: `AppShell` draws its navigation by that mode, and the components that take another form on a phone take it by the same mode.

Two parts, both exported from the root of the kit, `@verstat/ui`:

- **the detectors**, plain functions and types without React: they run on a server and in a test without a DOM too;
- **`EnvironmentProvider` and its hooks**, which keep the state current in React.

## Use

### In React

`EnvironmentProvider` wraps the application, and keeps the state current as the window changes:

```tsx
import { EnvironmentProvider } from "@verstat/ui";

export function App() {
  return (
    <EnvironmentProvider>
      <MainLayout />
    </EnvironmentProvider>
  );
}
```

`useEnvironment()` gives the whole state, `EnvironmentState`, and `useLayoutMode()` the layout mode alone. Both throw outside an `EnvironmentProvider`.

**Who needs the provider.** Every component of the kit that reads the layout mode, and so throws without an `EnvironmentProvider` above it:

- `AppShell`, which draws the navigation of a phone or of a wide screen;
- the components that take another form on a phone, a bottom sheet in place of a popover, a modal or a side drawer: `Select`, `ColorPicker`, `PhoneInput`, `PickerWrapper` with the pickers that open their panels through it, `DateTimeRangePicker`, `DialogShell` with `FormShell`, `PreviewShell`, and `ConfirmProvider`, whatever its `surface`.

A product puts the provider at its root, above all of them, not only above `AppShell`; `ConfirmProvider` goes inside it. A test gives the state through `EnvironmentContext`, below.

```tsx
import { useEnvironment, useLayoutMode } from "@verstat/ui";

export function MainLayout() {
  const layoutMode = useLayoutMode(); // "mobile" | "desktop"
  const { capabilities } = useEnvironment();

  return layoutMode === "mobile" ? <PhoneLayout /> : <WideLayout />;
}
```

- `EnvironmentProvider` takes `initialState`, a state to start with instead of the detected one: for rendering on a server, or for a test.
- `EnvironmentContext`, the context itself, lets a test give a state directly: `<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode: "mobile" }}>`.

### The detectors

```ts
import { detectEnvironmentState } from "@verstat/ui";

const environment = detectEnvironmentState();
environment.layoutMode; // "mobile" | "desktop"
```

- `detectEnvironmentState(window?)` — the whole state at this moment. Without a window, on a server, it takes a window of 1024 × 768 px: a desktop.
- `calculateLayoutMode(deviceType, orientation, width)` — the layout mode: a phone is always `mobile`; a tablet is `mobile` in portrait and `desktop` in landscape; a desktop is `desktop`, and `mobile` in a window narrower than 768 px.
- `detectDevice(userAgent, width, maxTouchPoints)` — `mobile`, `tablet` or `desktop`: by the user agent first, then by touch and the width it is given, which `detectEnvironmentState` takes from the window, `innerWidth`.
- `detectIsIPad(navigator)` — an iPad on iPadOS 13 and later.
- `detectOS(userAgent, platform, maxTouchPoints)` — `ios`, `android`, `mac`, `windows`, `linux` or `unknown`.
- `detectOrientation(width, height)` — `landscape` when the width is at least the height, `portrait` otherwise.

### The state

`EnvironmentState`:

| Field | What it holds |
|---|---|
| `viewport` | the `width`, the `height` and the `orientation` of the window |
| `device` | `type`, a `DeviceType`: `mobile`, `tablet` or `desktop`; `os`, an `OperatingSystem`; `isIPad` |
| `capabilities` | `hasTouch`, a touch screen; `pointer`, `coarse` (a finger) or `fine` (a mouse, a stylus); `canHover`, a real hover, which leaves no styles stuck |
| `app` | `isStandalone`: the application runs installed, as a PWA |
| `layoutMode` | `mobile` or `desktop`, a `LayoutMode` |

The types are exported too: `EnvironmentState`, `LayoutMode`, `DeviceType`, `Orientation`, `OperatingSystem`.

## Why it is built this way

- **One rule of a phone for the whole kit.** The navigation and the components that take the form of a phone go by the same layout mode, so a screen never mixes the two: a tablet in portrait gets the navigation of a phone and its bottom sheets together. The components once measured the window themselves, counting 768 px or less as a phone, while the shell went by the layout mode, in which a window of a desktop is a phone below 768 px and a tablet in portrait is one at any width: the two rules parted on tablets, on phones in landscape and at 768 px exactly.
- **The state is detected again at most once a frame.** `EnvironmentProvider` follows `resize` and `orientationchange` through `requestAnimationFrame`, and replaces its state only when the width, the height, the orientation or the layout mode changed, so that a component that reads the environment doesn't render at every pixel of a resize. A change of another field alone, such as a mouse plugged into a tablet, doesn't reach the state until one of those four changes.
- **An iPad presents itself as a Mac.** On iPadOS 13 and later its platform is `MacIntel`, as a Mac's is, and only its touch points tell it apart: more than one.
- **The detectors have no React:** they are plain functions of the window and its navigator, and run where there is no component, on a server and in a test.
