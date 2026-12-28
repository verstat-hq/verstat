import { ApiModule, BaseRepository, type PlaceOf, useEntity } from "@verstat/api-client";
import { customersServer } from "../demo/customers-server";
import { customerModel } from "./customer-model";

/** One set of data for everybody: its owner has no identifiers. */
const sharedPlace: PlaceOf<object> = { useOwner: () => ({}), base: () => "/api" };

class CustomersRepository extends BaseRepository<typeof customerModel, object> {}

const customersRepository = new CustomersRepository(
	new ApiModule(customerModel, sharedPlace, customersServer),
);

export const useCustomers = () => useEntity(customersRepository);
