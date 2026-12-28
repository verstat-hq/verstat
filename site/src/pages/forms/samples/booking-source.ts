import type { FormSchemaSource } from "@verstat/forms";
import {
	zHexColor,
	zIsoDuration,
	zPhoneNumber,
	zPlainDate,
	zPrice,
	zTimeString,
} from "@verstat/values";
import { z } from "zod";

/** A form without a model: what it reads is the schema of a creation alone. */
export const bookingSource = {
	createSchema: z.object({
		title: z.string().trim().min(2).max(60),
		seats: z.number().int().min(1).max(20),
		price: zPrice,
		duration: zIsoDuration.nullish(),
		day: zPlainDate,
		startsAt: zTimeString.nullish(),
		phone: zPhoneNumber.nullish(),
		color: zHexColor.nullish(),
		isUrgent: z.boolean().default(false),
	}),
} satisfies FormSchemaSource;
