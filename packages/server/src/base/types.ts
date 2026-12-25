import type { Column } from "drizzle-orm";

/**
 * How the parameters of a list, **already checked** by the `querySchema` of the model, become SQL.
 * It is for collections that a front end reads by parameters: a catalog comes whole, and is filtered
 * where it is shown. There is no sorting and no pages here.
 *
 * `Column` is the neutral base of Drizzle and not `PgColumn`: the operators (`eq`, `gte`, `ilike`)
 * are declared over it, so the application puts its column in without a cast.
 */
export interface FilterConfig<TQuery> {
	/** A period over one column: `col BETWEEN dateFrom AND dateTo`. */
	dateRange?: Column;
	/** Periods that overlap: `startCol <= dateTo AND endCol >= dateFrom`. */
	overlap?: [startCol: Column, endCol: Column];
	/** An exact match, a key of the query to its column: `eq` for one value, `inArray` for a list. */
	exact?: Partial<Record<keyof TQuery, Column>>;
	/** A search by these columns, `ILIKE %…%`, when the query has `search`. */
	search?: Column[];
}
