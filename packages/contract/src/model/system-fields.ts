import { zIsoDateTime } from "@verstat/values";
import { z } from "zod";

/**
 * The system fields every entity has. They are described once: `defineModel` adds them to the whole
 * `schema`, and the author of a model doesn't write them.
 */
export const systemFields = z.object({
	id: z.uuid(),
	createdAt: zIsoDateTime,
	updatedAt: zIsoDateTime,
});

/**
 * The field of a soft deletion. It is added to `schema` only with `softDelete: true`: one flag
 * decides both on the column `deletedAt` and on how records are deleted, so the two can't disagree.
 */
export const softDeleteField = z.object({
	deletedAt: zIsoDateTime.nullish(),
});
