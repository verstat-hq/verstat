# @verstat/collection

The records of an entity in a React application on the [Verstat](https://github.com/verstat-hq/verstat) framework: a table on a wide screen, a list of cards on a phone.

- **The filters, the search, the sorting, nested groups and totals** come from one description of the fields.
- **The table** holds tens of thousands of rows, with sticky headers, a density and a menu of a row.
- **The phone has a screen of its own:** cards, and a toolbar with every action under the thumb.
- **A record opens** in its preview, by a link too, and closes by "Back".
- **It says what has happened:** nothing found, nothing for this period, nothing yet, not read, not allowed.

The words come in Ukrainian, English and Russian.

```tsx
export function OrderCollection() {
	const { t } = useTranslation("orders");
	const orders = useOrders();
	const customers = useCustomers();

	const collection = useCollectionManager({
		projection: orderProjection,
		fields: orderListFields,
		fieldLabels: { number: t("number"), customer: t("customer"), acceptedAt: t("acceptedAt") },
		source: orders,
		lookups: { customers },
		loadData: () => [orders.getList(), customers.getList()],
	});

	return <CollectionShell collection={collection} title={t("orders")} />;
}
```

What an item is made of and what its fields can do is written with `@verstat/dataset`, the parts this package is put together from. A board, a map or a planner is built from the same parts, beside a collection and not inside it.

Everything that was read stays in the memory of the browser, and the filters and the groups work there without a request. A server that pages, sorts or filters by itself isn't supported.

## How a project gets it

Give your agent a link to the Verstat repository and ask it to add the collections of Verstat to your project. The agent installs this package at an exact version and follows `docs/install.md`. The application needs React 19, Tailwind CSS 4 and zod 4, and five packages of Verstat: `@verstat/dataset`, `@verstat/ui`, `@verstat/i18n`, `@verstat/api-client` and `@verstat/contract`.

## Contents

- `dist/` — the code, ES modules with their types.
- `styles/` — the line for Tailwind CSS that finds the classes of a collection.
- `docs/collection.md` — what the package gives, and every public name; `docs/manager.md` — the hook that reads and keeps a collection; `docs/screen.md` — what stands where, and what is said when there is nothing; `docs/values.md` — how a value, a column and a card look; `docs/install.md` — how the agent installs it; `docs/upgrades/` — the upgrade note of every version.
- `docs/MAP.md` — the map of the package's documents.
- `AGENTS.md` — the digest of its rules, which a project imports into every session of its agent.

## License

[MIT](LICENSE)
