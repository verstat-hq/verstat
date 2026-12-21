import { z } from "zod";
import { SemanticPeriod } from "./semantic-period.js";

// The zod schema of a semantic period, apart from the functions of `semantic-period.ts`: a bundler
// keeps the calls at the top of any module it takes something from, so a front end that only lists
// the periods would bundle zod with them.

/** The schema of a period's key: an unknown key is refused, not quietly replaced by a default. */
export const zSemanticPeriod: z.ZodEnum<typeof SemanticPeriod> = z.enum(SemanticPeriod);
