import type { FormDataPort } from "@verstat/forms";
import { repairsApi } from "../demo/repairs-api";
import type { Repair } from "./repair-model";

/** The way of the form to the data: returned means saved, thrown means not. */
export const repairsPort: FormDataPort<Repair> = {
	load: (id) => repairsApi.read(id),
	submit: (body, { entityId }) =>
		entityId ? repairsApi.change(entityId, body) : repairsApi.create(body),
};
