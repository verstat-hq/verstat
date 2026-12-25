---
type: module
description: What @verstat/contract gives and how a project uses it — defineModel, by which an entity is described once for the server and the front end, the form of the answers and the errors of an API, the common codes of errors, the issues of zod turned into codes, and made-up models for tests in the entry ./testing. Read before you declare an entity, or write code that answers a request or reads an answer.
related: [node_modules/@verstat/contract/docs/models.md, node_modules/@verstat/contract/docs/errors.md, node_modules/@verstat/contract/docs/install.md, node_modules/@verstat/values/docs/values.md]
---

# @verstat/contract

What a server and a front end have to agree on, written once. An entity is described by a model, and its schemas, its types and what both sides have to know of it come from that one description. Beside it stand the form of an answer, the form of an error, and the common codes. The same code runs on a server and in a browser.

The package describes, and does nothing by itself: it sends no request, mounts no route and touches no database. The code of the project does, and asks the model.

## The boundary of the package

- It gives the language of models, the form of the answers and the errors of an API, and the common codes of errors.
- It never holds an entity of a product or the list of its collections: the product declares them in its own domain package.
- It knows no tenant, no session and no permission. A project with tenants and one without them describe an entity the same way; whose data these are is said by the address, which the server gives. A permission in a model is a string that the project checks.
- It knows nothing of an interface: how a field is labeled and drawn is said where the form is.

## Running

There is nothing to run: a project imports the package. It is installed by `node_modules/@verstat/contract/docs/install.md`.

## Interface

### `@verstat/contract`

| What | Names |
|---|---|
| The description of an entity | `defineModel`, `SyncKind`, `systemFields`, `softDeleteField`, `enumValues` |
| The types of a description and of a model | `AnyModel`, `CatalogModel`, `MutableModel`, `SyncConfig`, `FilterConfig`, `CollectionName` |
| How the list of a collection is read | `listMethodOf`, `ListMethod` |
| The form of an answer | `ApiResponse`, `ResponseMeta`, `SyncStatus`, `HealthResponse` |
| The form of an error | `ApiErrorResponse`, `ValidationErrorDetail` |
| The codes of errors | `ErrorCode`, `ValidationErrorCode`, `TransportErrorCode` |
| The issues of zod as details of an error | `formatZodIssues`, `formatFieldPath`, `prefixIssues`, `indexedPrefix` |

How an entity is described, with every part of a description: `node_modules/@verstat/contract/docs/models.md`. The answers, the errors and their codes: `node_modules/@verstat/contract/docs/errors.md`.

```ts
// the domain package of the product
import { defineModel, enumValues, SyncKind } from "@verstat/contract";
import { zPlainDate, zPrice } from "@verstat/values";
import { z } from "zod";

export enum Collection {
	Customers = "customers",
	Invoices = "invoices",
}

export enum InvoiceStatus {
	Draft = "draft",
	Sent = "sent",
	Paid = "paid",
}

export const invoiceModel = defineModel({
	name: Collection.Invoices,
	fields: {
		number: z.string().trim().min(1).max(20),
		total: zPrice,
		dueDate: zPlainDate.nullish(),
	},
	// set by the server when the invoice is sent or paid: no form gives it
	managed: { status: z.enum(enumValues(InvoiceStatus)) },
	sync: { kind: SyncKind.None },
});

export type Invoice = z.infer<typeof invoiceModel.schema>;
export type NewInvoice = z.input<typeof invoiceModel.createSchema>;
```

`enumValues` gives the values of an enum of TypeScript as the non-empty tuple that `z.enum` takes.

### `@verstat/contract/testing`

Five made-up models for the tests of a mechanism that works with any model, such as a form drawn from a model or a repository: `catalogFixture`, `contactFixture`, `mutableFixture`, `childFixture` and `noneFixture`. Together they cover every kind of synchronization, both nested and flat entities, a managed field, and every kind of field a control can be derived from. They are for tests alone, and have nothing to do in an application.

```ts
import { catalogFixture } from "@verstat/contract/testing";

it("draws a control for every field of a creation", () => {
	expect(controlsOf(catalogFixture)).toHaveLength(Object.keys(catalogFixture.fields).length);
});
```

### zod in the bundle of a front end

`defineModel` makes schemas, so whatever imports a model brings zod with it, some 100 KB minified. The codes of errors, `listMethodOf` and the types bring none: a front end that only reads codes stays light.
