---
type: guide
description: Opening a record from any screen — the map of the previews of an application in DatasetProvider and why they are lazy, what a preview has to take, useEntityPreview for a link to another record, useEntityOverlays for a component that shows records, with the preview and the forms of creating and editing in the address, usePreviewEditForm for the form inside a preview, and who tells of a change. Read before you write a preview, open one, or put a form next to a list.
related: [node_modules/@verstat/dataset/docs/dataset.md, node_modules/@verstat/dataset/docs/address.md, node_modules/@verstat/ui/docs/components/preview-shell.md, node_modules/@verstat/api-client/docs/reading-and-saving.md]
---

# Previews of records

A preview shows one record over the screen: a panel on the side of a wide screen, a sheet on a phone. The project writes it on `PreviewShell` of the kit, and this package opens it by the name of a collection, so that a schedule or the results of a search can open an order without importing anything of the orders.

## The map

```tsx
import { DatasetProvider, type EntityPreviewRegistry } from "@verstat/dataset";
import { lazy } from "react";

const previews: EntityPreviewRegistry = {
	orders: lazy(() => import("./entities/order/OrderPreview")),
	customers: lazy(() => import("./entities/customer/CustomerPreview")),
};

<DatasetProvider previews={previews}>{children}</DatasetProvider>;
```

- **The components are lazy,** with a default export: each brings its sections, forms and nested lists, and plain imports would load half of the application for the first screen.
- **The map is written by hand, in one place.** An entity that registered its own preview when its file is imported would be missing exactly where nobody imports it.
- **A collection without a preview isn't an error for a list:** its lines can't be pressed, and the console of a developer has a warning. Keep a test that every entity that should have one has it.

## A preview

```tsx
export default function OrderPreview({ entityId, open, onClose, onExited, onChanged }: EntityPreviewProps) {
	const { item, getItem, isLoadingItem, isLoadedItem, error } = useOrders();
	const form = usePreviewEditForm();

	useEffect(() => void getItem(entityId), [getItem, entityId]);
	const order = item?.id === entityId ? item : null;

	const changed = () => {
		void getItem(entityId);
		onChanged?.();
	};

	return (
		<>
			<PreviewShell
				open={open ?? true}
				onClose={onClose}
				onExited={onExited}
				title={order?.number ?? ""}
				isLoading={isLoadingItem && !order}
				isRefreshing={isLoadingItem}
				error={order ? null : error}
				notFound={isLoadedItem && !item}
				onRetry={() => void getItem(entityId)}
				actions={[{ id: "edit", label: t("common:edit"), icon: Pencil, onSelect: () => form.open() }]}
			>
				{order && <OrderSections order={order} />}
			</PreviewShell>
			{form.canRender && (
				<OrderForm
					orderId={entityId}
					open={form.isActive}
					onExited={form.onExited}
					onSaved={() => {
						form.close();
						changed();
					}}
					onClose={(hasChanged) => {
						form.close();
						if (hasChanged) changed();
					}}
				/>
			)}
		</>
	);
}
```

- **It reads its record itself.** `EntityPreviewProps` has only the identifier, whether it is open, and what to call.
- **After a change it reads itself again and calls `onChanged`.** Whoever opened it reads its list by that.
- **The form stands beside the shell, and not in it:** what is inside goes when the preview reads or closes.
- **`usePreviewEditForm()` is `useOverlayState()` of the kit** that also knows of the address: opened from a list, the form has its own entry in the history, and "Back" closes the form alone. Opened by `useEntityPreview`, the form lives inside the preview.

## Opening one

From any place, such as the name of a customer in an order:

```tsx
const preview = useEntityPreview("customers", { onChanged: reload });

<Button variant="text" onClick={() => preview.open(order.customerId)}>{order.customer?.name}</Button>
{preview.node}
```

`node` is rendered where the hook is called, so whoever opened the preview learns of a change, and a preview opened from a preview closes with it. `open(id, "orders")` opens one of another collection. Here a collection without a preview throws: the call was written by hand.

## In a component that shows records

`useEntityOverlays` keeps in the address the preview, its form of editing and the form of creating:

```tsx
const overlays = useEntityOverlays({ scope: "orders", collection: "orders", onChanged: reload });

<Button onClick={overlays.create.open}>{t("newOrder")}</Button>
<OrderBoard
	openId={overlays.preview.openId}
	onOpen={overlays.preview.canOpen ? overlays.preview.open : undefined}
/>
{overlays.preview.node}
{overlays.create.canRender && <OrderForm {...overlays.create.formProps} />}
```

- `canOpen` says whether the collection has a preview: without one don't let a record be pressed.
- `openId` is the record whose preview is open, to mark its line.
- **The form is mounted by you,** since only you know which one it is and what it begins with. `formProps` are `open`, `onExited`, `onSaved` and `onClose(changed)`, the same as those of `useEntityForm` and `EntityFormShell` of `@verstat/forms`.
- `onChanged` is called when something was saved, or changed inside a form that was closed: read everything again there.
- `scope` is the area in the address, the same as that of the global filters of the component: `node_modules/@verstat/dataset/docs/address.md`.
