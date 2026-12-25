# @verstat/contract

The contract of data of the [Verstat](https://github.com/verstat-hq/verstat) framework: what a server and a front end have to agree on, written once. The same code runs on both.

- `defineModel` — an entity described once: its fields as schemas of [zod](https://zod.dev), and what it does besides them as plain data. The schemas of a creation, of a change, of the whole record and of a request come from it, and so do the types.
- The form of the answers and the errors of an API, with codes and parameters instead of phrases, so that the interface has the words.
- The common codes of errors, and `formatZodIssues`, which turns what zod found into codes and addresses of fields.
- `@verstat/contract/testing` — made-up models for the tests of code that works with any model.

The package describes, and does nothing by itself: it sends no request, mounts no route and touches no database. It knows nothing of tenants, sessions and permissions, and holds no entity of a product.

```ts
import { defineModel, SyncKind } from "@verstat/contract";
import { zPrice } from "@verstat/values";
import { z } from "zod";

export const serviceModel = defineModel({
	name: "services",
	fields: {
		title: z.string().trim().min(1).max(100),
		price: zPrice,
		isActive: z.boolean().default(true),
	},
	sync: { kind: SyncKind.Catalog },
});

export type Service = z.infer<typeof serviceModel.schema>;
```

## How a project gets it

Give your agent a link to the Verstat repository and ask it to add the contract of data of Verstat to your project. The agent installs this package at an exact version and follows `docs/install.md`. It needs Node.js 24 or newer, `@verstat/values`, and zod 4 in the project.

## Contents

- `dist/` — the code, ES modules with their types: the contract, and the models for tests.
- `docs/contract.md` — what the package gives and how to use it; `docs/models.md` — how an entity is described; `docs/errors.md` — the answers, the errors and their codes; `docs/install.md` — how the agent installs it; `docs/upgrades/` — the upgrade note of every version.
- `docs/MAP.md` — the map of the package's documents.

## License

[MIT](LICENSE)
