---
type: layer
description: The icons of the kit — every icon of lucide-react, with the types LucideIcon and LucideProps, from the entry @verstat/ui/icons, the only one that gives them; the root of the kit gives none. Read before you use an icon in an application, or give a component an icon.
---

# Icons

The kit gives the icons of `lucide-react` through an entry of its own, `@verstat/ui/icons`: every icon, and the types `LucideIcon` and `LucideProps`. An application takes its icons, and the type `LucideIcon`, from there, not from `lucide-react`.

## Use

```tsx
import { CalendarDays, type LucideIcon, Users } from "@verstat/ui/icons";

export function IconExample() {
  return (
    <div className="flex items-center gap-2">
      <CalendarDays className="h-5 w-5 text-primary" aria-hidden="true" />
      <Users className="h-5 w-5 text-tertiary" aria-hidden="true" />
    </div>
  );
}
```

Most components of the kit that take an icon — a module of the navigation, a tab, `IconButton`, `Badge`, an action of `FloatingToolbar` — take the component itself: `icon: CalendarDays`. `Button`, `Alert` and the action of `Select` take an element: `icon={<CalendarDays className="h-4 w-4" />}`.

**Only `@verstat/ui/icons` gives icons.** The root of the kit, `@verstat/ui`, doesn't re-export them: three icons of `lucide-react`, `Badge`, `Table` and `Radio`, have the names of components of the kit, and in the root a name is always a component.

## Why it is built this way

- **Every icon is a named export of an ES module,** so the bundle of an application holds only the icons it imports.
- **One entry, apart from the root,** so that an icon never takes the name of a component: when the root re-exported the icons, `Badge`, `Table` and `Radio` from the root were the components, and the icons of those names could not be reached there.
