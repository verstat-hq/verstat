import { Select, type SelectBaseProps } from "@verstat/ui";
import { useEffect } from "react";
import { useCustomers } from "./entities";

/** By this a customer is chosen in a global filter. */
export function CustomerSelect(props: SelectBaseProps) {
	const { items, getList, isLoadingList } = useCustomers();

	useEffect(() => {
		void getList();
	}, [getList]);

	return (
		<Select
			{...props}
			items={items}
			itemValue="id"
			itemLabel="name"
			itemCaption="phone"
			loading={isLoadingList}
		/>
	);
}
