import { BaseRepository, BaseService, type ServerDb } from "@verstat/server";
import { toIsoDateTime } from "@verstat/values";
import type { z } from "zod";
import { type Service, serviceModel } from "../../contract/samples/service-model";
import { type Person, workshopRows } from "./owners";
import { services } from "./schema";

type ServiceRow = typeof services.$inferSelect;
type NewService = z.output<typeof serviceModel.createSchema>;
type ServicePatch = z.output<typeof serviceModel.patchSchema>;

export class ServicesService extends BaseService<
	Service,
	ServiceRow,
	NewService,
	ServicePatch,
	unknown,
	Person
> {
	constructor(db: ServerDb) {
		super(new BaseRepository(db, services, workshopRows, services.id), db, serviceModel);
	}

	protected toEntity(row: ServiceRow): Service {
		return {
			...row,
			createdAt: toIsoDateTime(row.createdAt.toISOString()),
			updatedAt: toIsoDateTime(row.updatedAt.toISOString()),
		};
	}
}
