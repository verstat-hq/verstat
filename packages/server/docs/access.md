---
type: guide
description: Permissions on a server — how a project puts the list of permissions into the context of a request, requirePermission that guards a route, the fields a model declares restricted and how withAccess, present and presentEmbedded mask them on the way out, and what the mask doesn't do and the project does itself — a masked value written back, a filter by a hidden field, a field that isn't a string. Read before you guard a route by a permission, or put a field under one.
related: [node_modules/@verstat/server/docs/server.md, node_modules/@verstat/server/docs/repository-and-service.md, node_modules/@verstat/server/docs/errors.md, node_modules/@verstat/contract/docs/models.md]
---

# Permissions and masks

A permission is a string, such as `"repairs.manage"`. The project declares its permissions and counts who has which; the package asks for one by its name. It knows nothing of roles: ask for a permission in the code, since roles change with the product.

## The list of permissions

Whatever counts the permissions puts them into the context as `permissions`, a list of strings. It is the guard of sign-in, or a middleware after it: `node_modules/@verstat/server/docs/api.md` has one.

```ts
c.set("permissions", await permissionsOf(person));
```

**No list means no permissions.** A middleware left out, or standing after a route, ends in a refusal and in masked fields, and not in an open door.

## A route under a permission

```ts
new Hono<PersonEnv>().delete("/:id", requirePermission(Permission.RepairsManage), remove);
```

Without the permission it is a 403, `FORBIDDEN`. A button hidden in the interface is a convenience; this is the protection.

## A field under a permission

The model declares it, in `restricted`, by the permission to read it:

```ts
restricted: { phone: Permission.CustomerContactsRead },
```

The service masks it, once it knows the permissions of whoever asks:

```ts
new CustomersService(db).withAccess(c.get("permissions")).list(owner);
```

- Without `withAccess`, or without the permission, `"+380671234567"` leaves the server as `"+38•••••••567"`: three characters on each side, and a value of six characters or fewer is hidden whole. The true value isn't in the answer at all.
- The mask is put on every answer of the service: a list, a record, and the answers to a creation and a change. A new route needs nothing for it but `withAccess`.
- `withAccess` keeps the permissions in the service, so **make a service for each request**.
- `null` stays `null`: "there is no phone" isn't a secret, and isn't the same as a hidden one.

**An entity inside the answer of another** goes past the mask of its own service. Put it on by `presentEmbedded`, with the model of that entity:

```ts
protected toEntity(row: RepairRow): Repair {
	return { ...toRepair(row), customer: this.presentEmbedded(customerModel, toCustomer(row.customer)) };
}
```

An answer that no service makes, such as a report, takes `applyFieldMask(model, entity, permissions)`. `maskValue` masks one string.

## What the mask doesn't do

Declaring a field restricted hides it in the answers, and nothing more. The rest is the project's:

- **A masked value sent back is written.** A form that shows `"+38•••••••567"` and saves the whole record puts the dots in place of the phone. Refuse a change of the field from whoever can't read it:

  ```ts
  protected override async beforePatch(_owner: PersonalOwner, _id: string, data: CustomerPatch) {
  	const readable = this.permissions.includes(Permission.CustomerContactsRead);
  	if (data.phone !== undefined && !readable) throw new AppError(ErrorCode.Forbidden, 403);
  }
  ```

- **A filter and a search by the field** tell its value by trial. Leave the column out of `search` and `exact`, or refuse the parameter without the permission.
- **Only strings are masked.** A number, a list or an object under a permission leaves the server as it is. Leave such a field out in `toEntity` when `this.permissions` has no permission for it, and make it optional in the model.
- **The mask fits identifiers,** such as a phone or a number of a card. Of a short value it shows most: `"1200.00"` becomes `"120•.00"`. Leave an amount out, as above.
- **A log, an error and a hook** see the true value.
