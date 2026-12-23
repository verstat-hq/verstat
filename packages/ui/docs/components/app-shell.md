---
type: component
description: AppShell — the shell of an application, one frame of navigation in six parts — a side panel on a wide screen; a header, tabs, a bottom navigation and a system menu on a phone — around the working area; what scrolls, the page on a phone and the working area on a wide screen, and what a screen that sticks to an edge takes for its offset; the safe areas of the screen and the keyboard; what the frame draws itself, the tree of workspaces, modules and tabs, and the four slots, named by their places, which the application fills; the limit of five modules; the mode in which a screen scrolls itself, and the screen that reaches the bottom. Read before you lay out the screens of an application, put a control into its navigation, or give a screen a scroll of its own.
---

# AppShell

The shell of an application. It draws the navigation by the layout mode of the device, `useLayoutMode()`, and the screen of the active module in its working area, `main`:

- on a wide screen, `DesktopSidebar` with `main` beside it;
- on a phone, `MobileTopHeader`, the tabs of the active module in `MobileSubTabBar`, `main`, `MobileBottomNav`, and `SystemMenuSheet`, which the header and the bottom navigation open.

The layout mode comes from the environment, so `AppShell` needs an `EnvironmentProvider` above it, as the components of the kit that take another form on a phone do: `node_modules/@verstat/ui/docs/environment.md`.

## The frame and its slots

The kit keeps the frame of the navigation, its behavior and its tree; everything else is slots, which the application fills. What the frame draws itself, a product doesn't build again.

| Part | What the frame keeps | Its slots |
|---|---|---|
| `DesktopSidebar`, a wide screen | the logo of the brand; the tree of workspaces, modules and tabs; the collapse into a rail of icons, with its state kept | `sidebarTop`, under the logo; `sidebarBottom`, above the button that collapses the panel |
| `MobileTopHeader`, a phone | ☰, which opens the system menu; the label of the active module | `mobileHeaderTrailing`, its right part |
| `MobileSubTabBar`, a phone | the tabs of the active module | none |
| `MobileBottomNav`, a phone | up to five modules of the active workspace; the handle and the swipe up, which open the system menu | none |
| `SystemMenuSheet`, a phone | the bottom sheet and how it opens, by ☰, the handle and the swipe; the buttons of the workspaces, at two or more | `systemMenuContent`, above the buttons of the workspaces |
| `main`, both | the working area, clear of the panels; on a wide screen, the area that scrolls | the screen, `children` |

- **The frame draws no switch of the theme or of the language, no search, no tile of the user and no version.** What a product has of them goes into the slots: a switcher of a tenant, the tile of the user with its exit, `ThemeToggle` and `LanguageToggle`, which the kit gives as components of their own, the button of a search. Not every product has a light and a dark theme, or more than one language, so the frame draws no switch of its own. A typical assembly of the four slots: "The navigation of an application" in `node_modules/@verstat/ui/docs/ui.md`.
- **The slots are named by their places, not by what goes into them:** what a product puts there is its own, and a name of a meaning, such as a switcher of tenants, would promise a content the kit doesn't know.
- **A slot of the side panel** is a node, drawn as it is whether the panel is expanded or collapsed, or a function of the panel's state, `({ collapsed }) => …`, for content that takes another form in the rail of icons, or none: `SidebarSlot`, `node_modules/@verstat/ui/docs/components/desktop-sidebar.md`.
- **The content of the system menu** is a node, or a function that gets the way to close the menu, `({ close }) => …`, for an item of the content that leads elsewhere, such as the tile of the user to the profile: `SystemMenuSlot`, `node_modules/@verstat/ui/docs/components/system-menu-sheet.md`.
- **The right part of the header** is a node, in the height of the header.
- **An empty slot takes no room:** the frame draws no wrapper and no margin for it, and in the header a spacer as wide as ☰ keeps the label of the section in the middle.

## Examples

```tsx
import { AppShell, EnvironmentProvider, type NavWorkspaceItem } from "@verstat/ui";
import { CalendarDays, ListTodo } from "@verstat/ui/icons";

const workspaces: NavWorkspaceItem[] = [
  {
    id: "work",
    label: "Work",
    modules: [
      { id: "calendar", label: "Calendar", icon: CalendarDays },
      {
        id: "tasks",
        label: "Tasks",
        icon: ListTodo,
        tabs: [
          { id: "open", label: "Open", badge: 3 },
          { id: "done", label: "Done" },
        ],
      },
    ],
  },
];

export function App() {
  return (
    <EnvironmentProvider>
      <AppShell
        workspaces={workspaces}
        activeWorkspaceId="work"
        activeModuleId="tasks"
        activeTabId="open"
        onSelectModule={(workspaceId, moduleId, tabId) => navigate(workspaceId, moduleId, tabId)}
        sidebarBottom={({ collapsed }) => <UserTile compact={collapsed} />}
        systemMenuContent={<UserTile />}
      >
        <div>The screen of the active module</div>
      </AppShell>
    </EnvironmentProvider>
  );
}
```

`UserTile` is the product's own component. The items of the navigation, `NavWorkspaceItem`, `NavModuleItem` and `NavTabItem`, are described with the side panel: `node_modules/@verstat/ui/docs/components/desktop-sidebar.md`.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `workspaces` | `NavWorkspaceItem[]` | required | The whole navigation: the workspaces, their modules and tabs. A workspace has at most five modules, below |
| `activeWorkspaceId` | `string` | required | The active workspace. An empty string: none is active, as on a screen outside the workspaces, such as the settings of a tenant or the profile. The side panel and the system menu stay; a phone has no bottom navigation and no tabs then |
| `activeModuleId` | `string` | required | The active module; its label is the title of the header on a phone |
| `activeTabId` | `string` | — | The active tab of the module |
| `mobileTabVariant` | `"segmented" \| "underline"` | `"segmented"` | How the tabs look on a phone: `node_modules/@verstat/ui/docs/components/mobile-sub-tab-bar.md` |
| `onSelectWorkspace` | `(workspaceId: string) => void` | — | Called when the user chooses a workspace in the system menu of a phone. The side panel of a wide screen doesn't call it: it shows every workspace, and a module is chosen with its workspace through `onSelectModule` |
| `onSelectModule` | `(workspaceId: string, moduleId: string, tabId?: string) => void` | — | Called when the user chooses a module, with its first tab, or a tab |
| `hideNavigation` | `boolean` | — | Hides the workspaces, the modules and the tabs: for a user with no tenant yet, or while one is being created. The slots stay |
| `sidebarTop` | `SidebarSlot` | — | The top of the side panel of a wide screen, under the logo: a node, or a function of `{ collapsed }` |
| `sidebarBottom` | `SidebarSlot` | — | The bottom of the side panel of a wide screen, above the button that collapses it: a node, or a function of `{ collapsed }` |
| `systemMenuContent` | `SystemMenuSlot` | — | The content of the system menu of a phone, above the buttons of the workspaces: a node, or a function of `{ close }` |
| `mobileHeaderTrailing` | `ReactNode` | — | The right part of the header of a phone, in the height of the header. A wide screen has no header, and doesn't draw it |
| `children` | `ReactNode` | required | The screen of the active module |
| `className` | `string` | — | Classes of the root |

The shell has no prop of a search, of a version or of a tenant: they are the product's, and go into the slots.

## Five modules in a workspace

A workspace has at most five modules. The bottom navigation of a phone shows the first five, and nothing else on a phone offers the rest; the side panel of a wide screen shows them all.

- **In development, the shell writes an error to the console** for every workspace with more than five modules, naming it and the number of its modules, in either layout: the developer, who works on a wide screen, learns of it before a phone drops anything. It is written once for the same tree, not at every render. Development is what the bundler says, as for React: a build for production, whose bundler sets `process.env.NODE_ENV` to `"production"`, writes nothing.
- **The shell still shows five** at the bottom of a phone: it doesn't cut the tree, and doesn't choose which modules go.
- How a project keeps within five is the project's: the rule, `node_modules/@verstat/ui/docs/ui.md`.

## Layout

- **On a phone the page scrolls**, as any site does, so the bars of Safari collapse, a tap on the status bar takes the page to the top, and a pull refreshes it at its very top only. The header with the tabs, and the bottom navigation, are fixed to the window, and `main` keeps the content clear of them by their measured heights.
- **On a wide screen `main` scrolls**, beside the side panel, in a root of `h-screen`. The page itself doesn't.
- **A shell inside another shell**, such as a stand, is a column in the box it is given by `className`, and its `main` scrolls in either layout: nothing of it is fixed to the window.
- **A change of the workspace, the module or the tab** opens the section from the top. "Back" of the browser returns to the place where the section was left: the browser puts the page back itself.
- **A change of the layout keeps the screen.** When a tablet is turned or a window is narrowed, the panels change around `main`, and `main` stays the same with all that is in it: the text typed, the state of the components, the focus, and the place in the scroll, which the shell carries from the page to `main` and back. A screen has nothing to save for it. What a screen draws as another tree for a phone, by `useLayoutMode()` of its own, is made anew, as by any condition in React: keep its state above the condition.

### What sticks to an edge of the page

On a phone the panels lie over the edges of the page. Whatever a screen sticks to the page itself takes their heights from two variables, which the shell sets on its root:

| Variable | What it is |
|---|---|
| `--app-shell-top` | The height of the header with the tabs |
| `--app-shell-bottom` | The height of the bottom navigation; zero while the keyboard hides it |

```tsx
<div className="sticky top-[var(--app-shell-top,0px)] bg-surface">{/* the filters of a list */}</div>
```

- Both are `0px` where nothing covers the page: on a wide screen, for a screen that scrolls itself, in a shell inside another one. So one class serves both layouts.
- **Inside a container that scrolls itself**, such as a card, stick to its edge, `top-0` or `bottom-0`: the panels don't cover it.
- `FloatingToolbar` does it all itself, `node_modules/@verstat/ui/docs/components/floating-toolbar.md`.
- The browser knows the heights as the `scroll-padding` of the page, so a field it brings into view stops beside a panel, not under it.
- Give a height that depends on the shell by the variables too, such as `calc(100dvh - var(--app-shell-top) - var(--app-shell-bottom))`, not by a number.

### The safe areas and the keyboard

- **The shell keeps clear of the safe areas of the screen:** the navigation stays above the line of the system gesture at the bottom, and the panels and `main` beside the camera of a phone turned sideways. The browser gives these areas only to a page with `viewport-fit=cover` in its `<meta name="viewport">`: `node_modules/@verstat/ui/docs/install.md`. Without it, in an application on the home screen of an iPhone, the swipe up that opens the system menu minimizes the application.
- **While the on-screen keyboard is open, the navigation hides,** and what sticks above it goes down to its place. The keyboard counts as open when a field has the focus and the visible area is much lower than the document's `clientHeight`. When it closes, the shell moves the page by a pixel and back: Safari on iOS otherwise leaves what is `sticky` drawn where it stood over the keyboard, such as a toolbar in the middle of the screen, until the next scroll.

## Behavior

- **The shell takes no floating toolbar.** The component that needs one draws it.
- **The shell draws no search.** An application that searches puts the button of its search into `mobileHeaderTrailing`, and its line into `systemMenuContent`. A control of the frame that looks working and searches nothing would promise a function that isn't there.
- **The panels are the shell's own, not a registry as in Vuetify.** Vuetify computes the padding of `main` from the sizes of the panels registered with it (`--v-layout-*`), since its panels are any components anywhere in the tree. Here the shell draws both panels itself and measures them; an application adds no panels of its own, only the content of the slots.
- **Content wider than the screen of a phone moves the whole page sideways.** Give a wide block a scroll of its own, `overflow-x-auto`.
- **While the page still moves by inertia, a swipe up over the bottom navigation scrolls the page further instead of opening the system menu;** once it has stopped, the swipe opens the menu. Safari on iOS gives the page no touch event during the inertia, so the navigation doesn't learn of the gesture.

## A screen with its own scroll

A table needs an area of its own that scrolls on both axes: its header, its first column and the headers of its groups stick only inside it, `node_modules/@verstat/ui/docs/components/table.md`. Inside a page or a `main` that scrolls, a wrapper that scrolls sideways takes the sticking over, and the sideways scrollbar goes under the last row. So the shell has a second mode, which a screen asks for with `useScreenOwnsScroll()`:

```tsx
import { useScreenOwnsScroll } from "@verstat/ui";

function RecordsScreen() {
  useScreenOwnsScroll(); // neither the page nor `main` scrolls: the screen takes the height of `main`
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <RecordsToolbar />
      <div className="min-h-0 flex-1">{/* the table, with its own area of scroll */}</div>
    </div>
  );
}
```

- **While the component that called the hook is mounted,** `main` becomes a column (`flex flex-col overflow-hidden`) with the same padding; the root of the screen stretches to its height with `min-h-0 flex-1`. On a phone the shell is then a column exactly as high as the screen, `h-dvh`, with its panels in the flow, and the bars of Safari don't collapse.
- **A pull at the top of an area shouldn't refresh the page:** `VirtualList` and `Table` keep the pull in themselves on such a screen of a phone. Give an area of your own `overscroll-y-contain`.
- **A bottom without padding, at the screen's request:** with `useScreenOwnsScroll({ bottom: "edge" })`, the shell removes the bottom padding of `main` while the screen is there. So a list on a phone reaches down to the navigation under its floating toolbar. The screen doesn't measure the padding or undo it itself: the padding of `main` is the shell's business.
- **The mode is set by the screen that needs it,** not by the application: the shell scrolls the screens that don't call the hook. It is not a flag of a route either: the kit doesn't know the router of the application.
- **Several claims are counted:** when the screen changes, the new one may claim the mode before the old one releases it. Outside the shell, the hook does nothing.
- Its user is a screen with a `Table`. A list of a phone doesn't need it: `VirtualList` scrolls with the page, and the bars of the browser collapse.

## A screen that reaches the bottom

A screen that the shell scrolls may still need the bottom of `main` without its padding: a list that scrolls with the page goes under its floating toolbar down to the navigation. It asks for that with `useScreenReachesBottom()`:

- while the component that called the hook is mounted, `main` has no bottom padding and is a column at least as high as the screen, so the root of the screen stretches to the bottom with `flex-1`, even when it holds little, and a toolbar stands at the bottom of the screen under an empty list too;
- the content still ends above the bottom navigation of a phone;
- what scrolls doesn't change. Outside the shell, the hook does nothing.

The whole layout of such a screen: `node_modules/@verstat/ui/docs/components/virtual-list.md`, Scrolling with the page.
