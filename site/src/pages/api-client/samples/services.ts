import { ApiModule, BaseRepository, useEntity } from "@verstat/api-client";
import { serviceModel } from "../../contract/samples/service-model";
import { type CompanyOwner, companyPlace } from "./company";

class ServicesRepository extends BaseRepository<typeof serviceModel, CompanyOwner> {}

const servicesRepository = new ServicesRepository(new ApiModule(serviceModel, companyPlace));

export const useServices = () => useEntity(servicesRepository);
