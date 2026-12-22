---
type: decision
description: The icons of the kit are those of lucide-react, chosen over Font Awesome and Heroicons for its fit with shadcn/ui, its tree-shaking, its one style and its wide choice of icons; a product takes them, with the types LucideIcon and LucideProps, only from the entry @verstat/ui/icons, as the root of the kit doesn't re-export them; an icon is sized, colored and stroked by classes, and the system elements of the shell and of the floating toolbar have their icons named. Read before choosing an icon or giving a component one, or changing the library of icons or its entry.
status: accepted
date: 2026-07-22
related: [packages/ui/docs/icons.md, docs/decisions/0035-kit-before-its-first-release.md, docs/decisions/0042-the-kit-in-a-product.md, docs/decisions/0044-rules-a-package-brings.md, docs/packaging.md]
---

# 0049. The icons of the kit are those of lucide-react, given through an entry of their own

## Context

In the repository the framework came from, the shell of navigation of an application ([0046](0046-navigation.md)), its floating toolbar, its system menus and the cards of its records needed one library of vector icons, in SVG. The icons had to meet four requirements:

1. **Fit with shadcn/ui and Tailwind CSS 4:** the size, the color and the width of the stroke are set by classes, such as `h-5 w-5`, `text-primary` or `text-on-surface-variant`, and `stroke-[2]`.
2. **Tree-shaking:** imports of ES modules, which don't swell the bundle of an application.
3. **Accessibility:** the attributes `aria-hidden` and `role="img"` on an icon.
4. **A wide choice for the domains of products:** icons of services, of a stock, of finance and of the relations with clients, and of the narrower subjects of a product.

## Options

### Font Awesome, `@fortawesome/react-fontawesome`

- A heavy package, and a complex configuration of its types.
- It doesn't fit the utilities of shadcn/ui.

### Heroicons, `@heroicons/react`

- The official set of Tailwind Labs.
- A narrow choice of special icons: none for the subjects of a product's domain, or for its narrow functions.

### lucide-react

- The de facto standard in shadcn/ui and in React applications.
- Tree-shaking in full: the bundle holds only the components of the icons that are imported.
- One clean style: outlines, 24 by 24, with rounded corners.
- Every special icon that was needed, such as `CalendarDays`, `Package`, `Wallet`, `Receipt` and `Store`.

## Decision

lucide-react, the set of icons of the kit and of the products built on it. It is a dependency of `@verstat/ui`, and a product gets it with the kit.

- **The icons come only from the entry `@verstat/ui/icons`:** every icon of lucide-react, with the types `LucideIcon` and `LucideProps`. A product takes its icons, and the type `LucideIcon`, from there, not from `lucide-react`. The root of the kit doesn't re-export them: three icons, `Badge`, `Table` and `Radio`, have the names of components of the kit, and in the root a name is always a component ([0035](0035-kit-before-its-first-release.md)). How a product uses them: [icons](../../packages/ui/docs/icons.md).
- **The way of use:** an icon is a component, and its size, its color and the width of its stroke are classes, its colors by the roles of the kit. Next to the label of its button, it is hidden from a screen reader by `aria-hidden`:

  ```tsx
  import { CalendarDays } from "@verstat/ui/icons";

  export function NavItemExample({ label }: { label: string }) {
    return (
      <button className="flex items-center gap-2 text-primary hover:text-primary/80">
        <CalendarDays className="h-5 w-5 stroke-[2]" aria-hidden="true" />
        <span>{label}</span>
      </button>
    );
  }
  ```

- **The icons of the system elements** of the shell and of the floating toolbar:

  | Element | Icon | Use |
  |---|---|---|
  | The system menu | `Menu` | The button of `MobileTopHeader` that opens `SystemMenuSheet` |
  | The search | `Search` | The search line of `SystemMenuSheet`, the button of the search of `MobileTopHeader`, the magnifier of `FloatingToolbar` |
  | Quick creation | `Plus` or `PlusCircle` | The primary action of `FloatingToolbar` |
  | Filters | `SlidersHorizontal` or `Filter` | Filtering a list, an action of `FloatingToolbar` |
  | The view | `LayoutGrid` or `List` | Switching the view of a list, a grid or a table |

  The kit draws `Menu` and `Search` itself. The actions of `FloatingToolbar` take their icons from the component that plugs it in ([0053](0053-floating-toolbar.md)), so creation, filters and the view get these icons from the product.

## Consequences

- The bundle of an application holds only the icons it imports: lucide-react declares no side effects, and the kit declares none outside its CSS, `sideEffects: ["**/*.css"]` ([0042](0042-the-kit-in-a-product.md)).
- The kit and a product draw icons of one style, from one version of lucide-react, the kit's.
- A name from the root of the kit is always a component, so the icons need no rule in the digest of the kit ([0044](0044-rules-a-package-brings.md)).
- The icons of a product's workspaces and modules are the product's: it passes them to the navigation of the kit as components, such as `icon: CalendarDays`, and the kit names none of them.

## History

- 2026-07-22: made in the repository the framework came from, for the navigation of one product: lucide-react as the set of icons of the product and a dependency of the kit; a map of the icons of the product's workspaces and modules, and of the system elements; and an example of use that imported the icons from `lucide-react`. The kit gave them through an entry of icons of its own, and re-exported them from its root as well.
- 2026-08-22: the map of the workspaces and modules marked there as not accepted: an estimate of their composition made before the analysis of the product's domain, with two candidates for every icon, while the composition of the navigation belongs to the product and is kept in its own documents. The choice of lucide-react, the way of use and the icons of the system elements stayed in force.
- 2026-12-18: icons only from `@verstat/ui/icons`, the root of the kit no longer re-exporting them, as the icons `Badge`, `Table` and `Radio` clashed there with the components of those names; decided before the first release of the kit ([0035](0035-kit-before-its-first-release.md)), and done at the move of the kit's code on 2026-12-21.
- 2026-12-22: moved to the framework with the kit. The map of the product's workspaces and modules is left out, and so are the icons of the product's domain among the examples. The example of use imports from `@verstat/ui/icons`: it imported from `lucide-react`, while the kit's own document had a product take its icons from the kit. The secondary color of the requirements is the kit's role, `text-on-surface-variant`, as the kit has no `text-muted-foreground` of shadcn/ui.
