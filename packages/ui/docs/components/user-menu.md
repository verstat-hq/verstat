---
type: component
description: UserMenu — whoever has signed in, for the slots of AppShell, one button with the initials or a photo, the name and a line under it, and a menu that opens from it, with the circle alone in the rail of a collapsed side panel; it knows no session, so who the person is and what the items do the application says. Read before you show who has signed in, or put the account and the signing out into the navigation.
---

# UserMenu

Whoever has signed in, for the slots of `AppShell`: the bottom of the side panel, and the system menu of a phone. The whole of it is one button, and a menu opens from it: the account, the signing out, whatever else is the person's own.

It knows no session: who the person is, and what the items do, the application says.

## Examples

```tsx
import { AppShell, UserMenu } from "@verstat/ui";
import { LogOut, User } from "@verstat/ui/icons";

const items = [
  { label: t("account"), icon: User, onSelect: openAccount },
  { label: t("signOut"), icon: LogOut, onSelect: signOut },
];

<AppShell
  sidebarBottom={({ collapsed }) => (
    <UserMenu name={user.name} caption={user.email} items={items} collapsed={collapsed} />
  )}
  systemMenuContent={({ close }) => (
    <UserMenu
      name={user.name}
      caption={user.email}
      items={items.map((item) => ({ ...item, onSelect: () => { close(); item.onSelect(); } }))}
    />
  )}
  // …
/>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `name` | `string` | required | Who has signed in: a name, or an email where there is no name |
| `items` | `MenuItems` | required | What the menu holds, as in `Menu`: `node_modules/@verstat/ui/docs/components/menu.md` |
| `caption` | `string \| null` | — | The second line: an email, a role, a branch |
| `image` | `string \| null` | — | The address of a photo; without one, the initials: `node_modules/@verstat/ui/docs/components/avatar.md` |
| `collapsed` | `boolean` | `false` | The rail of a collapsed side panel: the circle alone, with the same menu |

The rest, and the `ref`, go to the `<button>`.

## Behavior

- **It takes the width of its slot.** A long name and a long caption are cut by their ends, each in one line.
- **In the rail** the name is the button's `aria-label` and its `title`, and the menu is the same. A node in place of a function in `sidebarBottom` knows nothing of the rail: give the slot a function, as above.
- **The menu opens upwards,** as the button stands at the bottom, and on a phone it is a sheet. The name is its title there.
- **On a phone the system menu stays open** when an item is chosen, as with everything in it. An item that leads elsewhere closes it by `close` of the slot, as above.
- **The signing out isn't `danger`:** nothing is lost by it.
