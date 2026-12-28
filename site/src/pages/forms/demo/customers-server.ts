import { DemoServer } from "../../api-client/demo/demo-server";
import { customerModel } from "../samples/customer-model";

/** The customer of the first repair. */
export const FIRST_CUSTOMER_ID = "0d8f8b52-7c1e-4a55-8a34-0c1d9e2f3a01";

/** The server of customers, in the memory of the page. */
export const customersServer = new DemoServer({
	createSchema: customerModel.createSchema,
	records: {
		"/api/customers": [
			{ id: FIRST_CUSTOMER_ID, name: "Corner Café", city: "Lviv" },
			{ id: "0d8f8b52-7c1e-4a55-8a34-0c1d9e2f3a02", name: "Maria Koval", city: null },
		],
	},
	delay: 300,
});
