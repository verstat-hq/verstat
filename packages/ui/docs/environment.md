---
type: layer
description: The environment of the device in the kit — the detectors of the window, its orientation, the type of the device, its system and its input, the layout mode that follows from them, the one rule of a phone by which AppShell, every component that takes another form on a phone and the styles of the kit go, and EnvironmentProvider with its hooks, which keep it current in React, put it on the root of the document for the styles, with what the application is worked with, a finger or a mouse, by which the sizes of the controls go, and which those components need above them; all exported from the root of the kit. Read before you make a screen or a component depend on the device or on the width of the window, or put the providers of an application.
---

# Environment

What the kit knows about the device it runs on: the size and the orientation of the window, the type of the device and its operating system, the kind of pointer and of input, whether the application runs installed, and the layout mode that follows from them, `mobile` or `desktop`. It is the one rule of a phone for the whole kit: `AppShell` draws its navigation by that mode, the components that take another form on a phone take it by the same mode, and the styles of the kit read it from the root of the document.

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

`Menu`, `ContextMenu`, `rowMenu` of `Table`, `LanguageToggle` and `ToastProvider` read it as well, and take the form of a wide screen without a provider, rather than throw.

A product puts the provider at its root, above all of them, not only above `AppShell`; `ConfirmProvider` and `ToastProvider` go inside it. A test gives the state through `EnvironmentContext`, below.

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

### In the styles

`EnvironmentProvider` also puts the layout mode on the root of the document, `<html data-layout-mode="mobile">` or `"desktop"`, before the browser paints, and takes it off when it unmounts. The styles of the kit read it, so they follow the same rule of a phone as its components: the title of a page, `text-page-title`, is that of a desktop only in the layout of a desktop, and the text of a field is 16 px in the layout of a phone, so that iOS doesn't zoom into a field when it gets the focus. The mode is on the root, so it reaches what a component draws in a portal in `body`, a modal or a bottom sheet, too. A project does nothing for it but put the provider.

- **Until they are put, and without a provider, the styles take the values of a phone and of a finger:** its title of a page, the text of a field 16 px, and controls 44 px high. A product with the provider at its root doesn't see that state: the provider puts the mode before the first paint.
- **Beside the mode stands the hand,** `data-hand="finger"` or `"mouse"`: what the application is worked with. It is a mouse on a computer in the layout of a desktop, and a finger everywhere else: on a phone, on a tablet in both orientations, and in a narrow window of a computer, which shows the layout of a phone. The sizes of a control, `h-control-sm`, `h-control` and `h-control-lg`, go by it, and so does the variant `mouse:` of the kit, for what a product makes smaller under a mouse: `py-3 mouse:py-1`.
- **Only a provider with no provider above it writes them.** A provider inside another gives its mode to its own tree alone, as a stand of a phone inside a page of a desktop does, and the root keeps the mode of the page. Of two providers side by side, such as in two roots of React, the root carries the mode of the one mounted first, and loses it only when no provider is left.
- `EnvironmentContext.Provider` alone, as a test gives it, writes nothing on the root.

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

- **One rule of a phone for the whole kit.** The navigation and the components that take the form of a phone go by the same layout mode, so a screen never mixes the two: a tablet in portrait gets the navigation of a phone and its bottom sheets together. The components once measured the window themselves, counting 768 px or less as a phone, while the shell went by the layout mode, in which a window of a desktop is a phone below 768 px and a tablet in portrait is one at any width: the two rules parted on tablets, on phones in landscape and at 768 px exactly. The styles of the kit went by the width too, until they took the mode from the root of the document.
- **The sizes go by the hand, not by the layout.** A tablet on its side has the layout of a desktop, and is worked with a finger: by the layout it would get the buttons of a mouse, 36 px high, in one orientation and those of a finger in the other.
- **The mode is on the root of the document, not on an element of the provider.** A modal, a bottom sheet or a popover is drawn in a portal in `body`, outside the tree of the provider, and a rule of the styles must reach it; the root holds both. So the root takes the mode of one provider only, the outermost, the first mounted: a provider of a stand or of a test inside it doesn't move the styles of the page.
- **The state is detected again at most once a frame.** `EnvironmentProvider` follows `resize` and `orientationchange` through `requestAnimationFrame`, and replaces its state only when the width, the height, the orientation or the layout mode changed, so that a component that reads the environment doesn't render at every pixel of a resize. A change of another field alone, such as a mouse plugged into a tablet, doesn't reach the state until one of those four changes.
- **An iPad presents itself as a Mac.** On iPadOS 13 and later its platform is `MacIntel`, as a Mac's is, and only its touch points tell it apart: more than one.
- **The detectors have no React:** they are plain functions of the window and its navigator, and run where there is no component, on a server and in a test.
