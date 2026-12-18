import { z } from "zod";
import { DomainTag } from "../enums/domain-tag.js";

/**
 * The zod schema of a mass in kilograms.
 *
 * The unit is written in the **name** of the schema and in the tag `domain`, not in the label of
 * the field: the label lives in the application and is translated, while the number must read the
 * same on a server, on the wire and in the interface. The same device as `IsoDuration`, except that
 * there the unit is inside the value, and here inside the type (a number can't be made to describe
 * itself).
 *
 * No upper bound: "no heavier than 100 kg" is a property of a particular field, not of the domain
 * type, and the limits differ from field to field. Zero is rejected along with negatives: there is
 * no zero mass, and usually it is an empty field that arrived as zero.
 *
 * The schema has no error text, on purpose: what goes out is `TOO_SMALL` with `params.min`, and the
 * words for a person live in the dictionaries of the interface.
 */
export const zWeightKg = z.number().positive().meta({ domain: DomainTag.WeightKg });
