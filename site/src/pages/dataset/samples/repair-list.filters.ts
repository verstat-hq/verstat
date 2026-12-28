import { defineGlobalFilters, entityFilter, periodFilter } from "@verstat/dataset";
import { SemanticPeriod } from "@verstat/values";

export const repairListFilters = defineGlobalFilters({
	period: periodFilter({ required: true, initial: SemanticPeriod.Last30Days }),
	customer: entityFilter("customers"),
});
