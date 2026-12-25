import type { Column } from "drizzle-orm";

/**
 * How the parameters of a list, **already checked** by the `querySchema` of the model, become SQL.
 * It is for collections that a front end reads by parameters: a catalog comes whole, and is filtered
 * where it is shown. There is no sorting and no pages here.
 *
 * The column of a field that the model declares `restricted` can't be named here: a list that can be
 * searched by it tells the hidden value by trial, and `BaseService` refuses to be made with one.
 *
 * `Column` is the neutral base of Drizzle and not `PgColumn`: the operators (`eq`, `gte`, `ilike`)
 * are declared over it, so the application puts its column in without a cast.
 */
export interface FilterConfig<TQuery> {
	/** A period over one column: `col >= dateFrom AND col <= dateTo`, by the bounds that are given. */
	dateRange?: Column;
	/** Periods that overlap: `startCol <= dateTo AND endCol >= dateFrom`, by the bounds given. */
	overlap?: [startCol: Column, endCol: Column];
	/** An exact match, a key of the query to its column: `eq` for one value, `inArray` for a list. */
	exact?: Partial<Record<keyof TQuery, Column>>;
	/** A search by these columns, `ILIKE %…%`, when the query has `search`. */
	search?: Column[];
}
