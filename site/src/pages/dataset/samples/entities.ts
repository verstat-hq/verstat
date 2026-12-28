import { ApiModule, BaseRepository, useEntity } from "@verstat/api-client";
import { type WorkshopOwner, workshopPlace, workshopServer } from "../demo/workshop-server";
import { customerModel, repairModel, workerModel } from "./models";

class RepairsRepository extends BaseRepository<typeof repairModel, WorkshopOwner> {}
class CustomersRepository extends BaseRepository<typeof customerModel, WorkshopOwner> {}
class WorkersRepository extends BaseRepository<typeof workerModel, WorkshopOwner> {}

// the site has no backend: its server lives in the page
const repairs = new RepairsRepository(new ApiModule(repairModel, workshopPlace, workshopServer));
const customers = new CustomersRepository(
	new ApiModule(customerModel, workshopPlace, workshopServer),
);
const workers = new WorkersRepository(new ApiModule(workerModel, workshopPlace, workshopServer));

export const useRepairs = () => useEntity(repairs);
export const useCustomers = () => useEntity(customers);
export const useWorkers = () => useEntity(workers);
