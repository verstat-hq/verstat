---
type: decision
description: A field that not everybody may see is declared in the model, with the permission to read it, and its value is masked by the server in one layer on the way out — one model for all, no projections for roles; without a word about permissions everything is masked; the package asks for a permission by its name and never counts who has it; the server refuses a change of a field by whoever can't read it, a filter by it, and an answer with a value that has no mask; and a check for a duplicate is still the project's to hold. Read before changing the masks, restricted, or how a server checks a permission.
status: accepted
date: 2026-08-08
related: [docs/decisions/0061-model-of-an-entity.md, docs/decisions/0067-base-of-a-server.md, packages/server/docs/access.md, packages/contract/docs/models.md]
---

# 0071. A field under a permission is declared in the model, and masked by one layer of the server

## Context

People who use one product may see different things: the phone of a customer is for some of them only. The record is the same, and so are its form, its list and its address.

## Options

### A model for each role

- An answer has exactly what a role may see.
- Roles are many and change, and a person has several. Every form, list and type would have to know which of the models came.

### The field left out of the answer

- Nothing to recognize it by.
- A field that is required in the model is missing, and every place that reads it has to know why.

### The value masked, by each route

- The record keeps its form.
- The first new route that forgets the mask gives the true value, and nothing tells of it.

### The value masked, by one layer

- The model declares the field and the permission, and the way out of a service masks it for every route, those not written yet included.

### Nothing was said of the permissions: show, or mask

- Show: a route that forgot to hand them over works at once, and leaks.
- Mask: it gives masked values, and somebody who may see them comes and asks.

### A masked value that a form sends back

- Written as it came, it takes the place of the value, and the value is gone. A strict schema of the field stops it, and few fields have one.
- Refused when it equals the mask: a mask with one character mended passes, and is written.
- Refused whatever it is, from whoever can't read the field: nothing to compare, and a phone can't be typed anew by somebody who doesn't see the old one. A product that wants that writes an operation for it.

## Decision

- **There is one model,** and a field keeps its place, its type and whether it is required. Without the permission the server puts a mask in place of the **value**: what leaves it is already masked, so there is nothing to find in the tools of a browser.
- **The permission is declared at the field,** `restricted` of the model, and not in a route. Two sides read it: the server masks, and the interface knows that the field is masked.
- **The mask is put on in one layer,** the way out of a service, for a reading and for the answers of a writing. An entity inside the answer of another goes past it, and has a call of its own.
- **It fails closed.** No list of permissions means none, both for a mask and for `requirePermission`.
- **The package asks for a permission, and never for a role.** Which permissions there are, and who has them, the project says: it puts a list of strings into the context.
- **A masked value takes no part in a writing, a filter or a check for a duplicate.** The mask would replace the value; a filter would tell it by trial; "there is such a phone already" would tell it at once.
- **A change of the field is refused to whoever can't read it,** by a 403 of `BaseService`, before the hooks and whatever the value is. A creation isn't: there is no value yet that a mask could replace.
- **A service isn't made with a filter by such a field.** It is a mistake of the code and not of a request, so it shows at the first call of the constructor and not in a list. The field and the column are compared by their name in the table of Drizzle, the only thing that ties the two.
- **What has no mask doesn't leave the server.** A number, a list or an object without the permission is an error, a 500: the model promised to close the field, and a value let through in silence would break the promise where nobody looks.
- **An interface that hides a button protects nothing:** the server checks everything by itself.

> [!UNACCEPTED]
> The base doesn't hold the check for a duplicate: a broken uniqueness answers `IN_USE` whoever asks. `packages/server/docs/access.md` tells a project to hold it by itself.

## Consequences

- A new field under a permission is one line in the model, and for a number or a list a line in `toEntity` too.
- A route of a change has to hand the permissions over as a route of a reading does: without them a change of the field is refused to everybody. So is one made by a job or a script, until it says by `withAccess` what it may, or writes by the repository.
- A field that has another name in the table isn't recognized in a filter, and neither is a query that a project writes by itself.
- The mask is made for identifiers such as a phone: of a short value it shows most.
- The hooks of a service and its logs see the true value.
