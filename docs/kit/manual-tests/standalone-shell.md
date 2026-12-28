---
type: guide
description: The checklist of manual testing of StandaloneShell, with a form on it, and of Enter in FormShell — the keyboard of a real phone over a page outside the navigation, the safe areas, a page higher than the screen, and the key "Done" that saves a window. Read before changing packages/ui/src/layout/StandaloneShell/ or how FormShell answers Enter, or when checking either by hand.
---

# StandaloneShell and Enter in FormShell — the checklist of manual testing

The components: [StandaloneShell](../../../packages/ui/docs/components/standalone-shell.md), [FormShell](../../../packages/ui/docs/components/form-shell.md). Why they are as they are: [0080](../../decisions/0080-screens-of-sign-in.md).

**The stands:** the framework's site, the pages `/kit/overlays/standalone-shell` and `/kit/overlays/form-shell`. The demo has a page of the whole screen, `#/entry`, and a window with a form, `#/clients?add=1`.

| # | What we do | What should happen |
|---|---|---|
| 1 | A phone, the demo added to the home screen: open `#/entry` | The logo stands clear of the camera, the line at the bottom clear of the line of the system gesture |
| 2 | A phone turned on its side | The page scrolls whole, with the logo; nothing goes under the camera |
| 3 | A phone: `#/clients?add=1`, press the name, type, press "Done" or Enter of the keyboard | The errors are shown, the focus is in the phone, and the keyboard stays |
| 4 | The same, with everything filled in | The client is saved once, and the keyboard goes with the window |
| 5 | A computer with a keyboard that composes, such as Japanese or Chinese: Enter ends a word in a field of the window | The word is taken, and the window stays |
| 6 | A computer, a window 400 px high: `#/entry` | The page scrolls, and the button can be reached |

## Where the cases came from

- **Cases 1 to 4:** the emulation of a phone in a browser has neither a keyboard nor safe areas.
- **Case 5:** a test in code holds the flag `isComposing`; whether a real keyboard sets it before our handler isn't seen there.

None of them has been passed on a device yet. In Safari of the simulator of an iPhone case 2 was seen on 2026-12-28, on the sign-in page of `@verstat/auth`. In Chrome on a Mac, in the emulation of a phone, the order of cases 3 and 4 was seen on 2026-12-28 by the events of a real keyboard.
