---
type: guide
description: Permissions on a server — how a project puts the list of permissions into the context of a request, requirePermission that guards a route, the fields a model declares restricted and how withAccess, present and presentEmbedded mask them on the way out; why a change of such a field, a search and a filter by it, and a value that isn't a string are refused, and what to write instead; and what is left to the project, a uniqueness that tells a hidden value. Read before you guard a route by a permission, put a field under one, or let such a field be changed or searched by.
related: [node_modules/@verstat/server/docs/server.md, node_modules/@verstat/server/docs/repository-and-service.md, node_modules/@verstat/server/docs/errors.md, node_modules/@verstat/contract/docs/models.md]
---

# Permissions and masks

A permission is a string, such as `"repairs.manage"`. The project declares its permissions and counts who has which; the package asks for one by its name. It knows nothing of roles: ask for a permission in the code, since roles change with the product.

## The list of permissions

Whatever counts the permissions puts them into the context as `permissions`, a list of strings. It is the guard that the project gives to `createApi`, or a middleware after it: `node_modules/@verstat/server/docs/api.md` has one.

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

A field that not everybody may see is closed on the server. A screen that doesn't show it closes nothing: the value has come to the browser with the answer, and is there in its tools.

The model declares the field, in `restricted`, by the permission to read it:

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

### A change of such a field

`patch` refuses it with a 403 `FORBIDDEN` from whoever can't read the field, before the hooks and before any query. Otherwise a form that sends back the whole record would put `"+38•••••••567"` in place of the phone. The value that came doesn't matter: a mask with one character mended would replace the phone just as well.

- **Tell the service the permissions in the route of a change too,** by `withAccess`. Without it the field is refused to everybody.
- Nothing is changed then, the other fields included. A form sends only the fields that whoever fills it in may read.
- A creation takes the field: there is no value yet that a mask could replace.
- Where somebody has to set a field without seeing it, write an operation of its own, by the repository, with a route and a permission of its own:

  ```ts
  async replacePhone(owner: PersonalOwner, id: string, phone: string) {
  	const [row] = (await this.repository.update(this.db, owner, id, { phone })) as CustomerRow[];
  	if (!row) this.throwEntityNotFound(id);
  	return { data: this.present(row), meta: {} };
  }
  ```

### A search and a filter

A list that can be searched by a hidden field tells its value by trial: a part of it that is right finds the record, and one that is wrong doesn't. So a service **isn't made** when `FilterConfig` names the column of a restricted field, in `search`, `exact`, `dateRange` or `overlap`: the constructor throws, and names the field. For those who may read it, make the search a query of its own, in a route under its permission.

The field is found by its name in the table of Drizzle. The package doesn't recognize one that `toEntity` gives under another name, `phone` from the column `contactPhone`, nor does it look into a query of your own: keep those out by yourself.

### A field that isn't a string

A number, a list or an object has no mask. Without the permission the answer isn't given at all: `applyFieldMask` throws, a 500 at the first request that meets such a value. After a creation or a change the record is written by then. Leave the field out in `toEntity`, and make it optional in the model:

```ts
protected toEntity({ weight, ...parcel }: ParcelRow): Parcel {
	const readable = this.permissions.includes(Permission.ParcelWeightsRead);
	return readable ? { ...parcel, weight } : parcel;
}
```

Close an amount of money in the same way, though it is a string: the mask fits identifiers, such as a phone or a number of a card, and of a short value it shows most. `"1200.00"` becomes `"120•.00"`.

## What is left to the project

- **A constraint of uniqueness** tells a hidden value by trial too: a 409 says that there is such a value already. Let only those who may read the field create records with it.
- **A log, an error and a hook** see the true value.
