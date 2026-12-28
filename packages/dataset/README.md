# @verstat/dataset

The data of a table, a list, a board or a map in a React application on the [Verstat](https://github.com/verstat-hq/verstat) framework: records joined with those they link to, narrowed on the server and in the browser, sorted, grouped and totalled.

- **A projection:** what an item of the screen is made of, out of several collections.
- **One description of the fields:** what is searched, filtered, sorted, grouped and totalled, and how.
- **The filters of what is read,** a period, a customer, a search on the server, with their panel and their place in the address of the page.
- **The filters over what was read,** with the exact number beside every option, for a wide screen and for a phone.
- **Sorting, nested groups and totals** in the form that the table and the list of `@verstat/ui` take, and the panel where a person sets them.
- **Previews of records and their forms** that open by the name of a collection, by a link too, and close by "Back".

The words come in Ukrainian, English and Russian.

```ts
export const orderProjection = defineProjection(orderModel, { customers: byId(customerModel) })({
	from: ["number", "status", "partsCount"],
	derived: {
		customer: { compute: (order, { customers }) => customers.get(order.customerId) ?? null },
	},
});

export const orderListFields = defineFields(orderProjection, {
	number: textField({ search: true }),
	customer: referenceField({ key: "id", label: "name", filter: true, sort: true, group: true }),
	status: enumField({ values: Object.values(OrderStatus), filter: true }),
	partsCount: numberField({ sort: true, total: "sum" }),
});
```

Everything that was read stays in the memory of the browser, and the search, the filters and the groups work there without a request. A server that pages, sorts or filters by itself isn't supported: the client of the data reads all the pages first.

The table and the list are in `@verstat/collection`, which is put together from these parts.

## How a project gets it

Give your agent a link to the Verstat repository and ask it to add the collections of Verstat to your project. The agent installs this package at an exact version and follows `docs/install.md`. The application needs React 19, Tailwind CSS 4 and zod 4, and four packages of Verstat: `@verstat/ui`, `@verstat/i18n`, `@verstat/api-client` and `@verstat/contract`. React Router 7 is optional.

## Contents

- `dist/` — the code, ES modules with their types.
- `styles/` — the line for Tailwind CSS that finds the classes of the filters and the panels.
- `docs/dataset.md` — what the package gives, and every public name; `docs/projection.md` — records joined with others; `docs/fields.md` — what a field can do; `docs/global-filters.md` — what is read; `docs/local-filters.md` — filters over what was read; `docs/ordering.md` — sorting, groups and totals; `docs/previews.md` — opening a record; `docs/address.md` — the address of a screen; `docs/own-view.md` — a way of your own to show records; `docs/install.md` — how the agent installs it; `docs/upgrades/` — the upgrade note of every version.
- `docs/MAP.md` — the map of the package's documents.
- `AGENTS.md` — the digest of its rules, which a project imports into every session of its agent.

## License

[MIT](LICENSE)
