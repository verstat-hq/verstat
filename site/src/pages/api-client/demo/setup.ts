import { configureApiClient } from "@verstat/api-client";
import { serviceModel } from "../../contract/samples/service-model";
import { DemoServer } from "./demo-server";
import { Log } from "./log";

// The one setup of the package on this site, as an application does it when it starts. The pages of
// this workspace load lazily, so it stands with them, and each imports it before its first request.

const service = (id: string, title: string, price: string) => ({
	id,
	...serviceModel.createSchema.parse({ title, price }),
});

export const server = new DemoServer({
	createSchema: serviceModel.createSchema,
	records: {
		"/api/companies/1/services": [
			service("s1", "Cleaning", "800"),
			service("s2", "Bearing replacement", "1250.50"),
		],
		"/api/companies/2/services": [service("s3", "Diagnostics", "300")],
	},
	delay: 400,
});

/** What came to the channel of errors, `onError`. */
export const channel = new Log();

configureApiClient({
	client: server,
	onError: ({ error, operation, collection }) =>
		channel.add(`${operation} of ${collection}: ${error.code}`),
});
