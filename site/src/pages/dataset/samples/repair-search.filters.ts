import {
	defineGlobalFilters,
	entityFilter,
	manyOfFilter,
	oneOfFilter,
	periodFilter,
	textFilter,
} from "@verstat/dataset";
import { SemanticPeriod } from "@verstat/values";

export const repairSearchFilters = defineGlobalFilters({
	period: periodFilter({ required: true, initial: SemanticPeriod.Last30Days }),
	search: textFilter(),
	customer: entityFilter("customers"),
	device: oneOfFilter(),
	statuses: manyOfFilter(),
});
