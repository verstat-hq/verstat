import type { InferQuery } from "@verstat/api-client";
import { type EntitySelectProps, useQuickCreate } from "@verstat/forms";
import { Select } from "@verstat/ui";
import { lazy, useEffect } from "react";
import type { Customer, customerModel } from "./customer-model";
import { useCustomers } from "./customers";

export type CustomerSelectProps = EntitySelectProps<InferQuery<typeof customerModel>>;

// its code is loaded when somebody presses "+"
const CustomerForm = lazy(() => import("./CustomerForm"));

export function CustomerSelect({
	query,
	creatable = false,
	value,
	onChange,
	multiple,
	...props
}: CustomerSelectProps) {
	const { items, getList, isLoadingList } = useCustomers();

	// the select reads its list itself
	useEffect(() => {
		void getList(query);
	}, [getList, query]);

	const { action, formNode } = useQuickCreate<Customer>({
		enabled: creatable,
		Form: CustomerForm,
		reload: () => getList(query),
		value,
		multiple,
		onChange,
	});

	return (
		<>
			<Select
				{...props}
				value={value}
				onChange={onChange}
				multiple={multiple}
				items={items}
				itemValue="id"
				itemLabel="name"
				itemCaption="city"
				loading={isLoadingList}
				action={action}
			/>
			{formNode}
		</>
	);
}
