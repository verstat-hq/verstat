import {
	and,
	type Column,
	eq,
	gte,
	ilike,
	inArray,
	isNull,
	lte,
	or,
	type SQL,
	type Table,
} from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import type { DbStatement, ServerDb } from "../db/types.js";
import type { RowsOf } from "./rows.js";
import type { FilterConfig } from "./types.js";

/** `%`, `_` and `\` in the text of a search are ordinary characters, and not a pattern of `LIKE`. */
const escapeLike = (text: string): string => text.replace(/[\\%_]/g, "\\$&");

/** The data of a creation or a change, without the column of the owner: `RowsOf.stamp` writes it. */
type MutationData = Record<string, unknown>;

/**
 * Access to the records of one table, always within the records of one owner.
 *
 * - The owner is a required parameter of every method. Who it is, the repository doesn't know: it
 *   asks `rows`. By default an owner is named by one string, an identifier.
 * - A mutation returns a statement of Drizzle that is **ready and not executed**: the service awaits
 *   it at once, or puts several into one unit of work by `runAtomic()`.
 * - The first parameter of a mutation, `d`, is what executes it: the statement is built from `d` and
 *   not from `this.db`. It holds the connection of a transaction; a statement built from `this.db`
 *   would take another connection of the pool, and go past the transaction (see `runAtomic`). The
 *   readings, `findAll` and `findById`, stand outside a unit of work, and stay on `this.db`.
 * - A soft deletion: with `deletedAtColumn`, `delete` is an `UPDATE`, and a record marked so is seen
 *   by no method.
 * - There are no pages, no limits and no sorting. The parameters of a list are in `filterConfig`.
 */
export class BaseRepository<TTable extends Table, TQuery = unknown, TOwner = string> {
	constructor(
		protected readonly db: ServerDb,
		protected readonly table: TTable,
		/** Whose the records are. It can't be forgotten: a repository doesn't compile without it. */
		protected readonly rows: RowsOf<TOwner>,
		protected readonly idColumn: Column,
		protected readonly deletedAtColumn?: Column,
		protected readonly filterConfig?: FilterConfig<TQuery>,
		/**
		 * The reference to the parent, for a nested entity. `findById`, `update` and `delete` are kept
		 * within the parent too when they are given a `parentId`.
		 */
		protected readonly parentColumn?: Column,
	) {}

	/** All the records of the owner that fit the parameters of the list. */
	async findAll(owner: TOwner, query?: TQuery): Promise<TTable["$inferSelect"][]> {
		const where = and(...this.baseConditions(owner), ...this.filterConditions(query));
		const rows = await this.db
			.select()
			.from(this.table as PgTable)
			.where(where);
		return rows as TTable["$inferSelect"][];
	}

	/** One record of the owner. One of somebody else, or of another parent, isn't found. */
	async findById(
		owner: TOwner,
		id: string,
		parentId?: string,
	): Promise<TTable["$inferSelect"] | undefined> {
		const where = and(
			eq(this.idColumn, id),
			...this.baseConditions(owner),
			...this.parentCondition(parentId),
		);
		const rows = await this.db
			.select()
			.from(this.table as PgTable)
			.where(where)
			.limit(1);
		return rows[0] as TTable["$inferSelect"] | undefined;
	}

	/** The statement of a creation; `rows` writes the owner in. It gives the row created. */
	create(d: ServerDb, owner: TOwner, data: MutationData): DbStatement {
		return d
			.insert(this.table)
			.values({ ...data, ...this.rows.stamp(owner) } as TTable["$inferInsert"])
			.returning() as unknown as DbStatement;
	}

	/** The statement of a change of the columns given. It gives the row changed, or none. */
	update(
		d: ServerDb,
		owner: TOwner,
		id: string,
		data: MutationData,
		parentId?: string,
	): DbStatement {
		return d
			.update(this.table)
			.set(data as Partial<TTable["$inferInsert"]>)
			.where(
				and(
					eq(this.idColumn, id),
					...this.baseConditions(owner),
					...this.parentCondition(parentId),
				),
			)
			.returning() as unknown as DbStatement;
	}

	/** The statement of a deletion: a mark with `deletedAtColumn`, or else a `DELETE`. */
	delete(d: ServerDb, owner: TOwner, id: string, parentId?: string): DbStatement {
		const where = and(
			eq(this.idColumn, id),
			...this.baseConditions(owner),
			...this.parentCondition(parentId),
		);
		if (this.deletedAtColumn) {
			// `updatedAt` moves with `deletedAt`: a soft deletion changes the state of the record too.
			// `.returning()` tells the service whether a row was there at all.
			return d
				.update(this.table)
				.set({ deletedAt: new Date(), updatedAt: new Date() } as Partial<TTable["$inferInsert"]>)
				.where(where)
				.returning() as unknown as DbStatement;
		}
		return d.delete(this.table).where(where).returning() as unknown as DbStatement;
	}

	/**
	 * The owner, and that the record isn't deleted: the conditions of **every** operation, and not of
	 * the readings alone.
	 *
	 * They are in one place on purpose. If a change and a deletion wrote their `WHERE` by themselves,
	 * a condition added here would cover the readings alone: a person wouldn't see a record of
	 * somebody else, and could change it by its id. The service does look for the record first, but
	 * then the protection would stand on the order of its calls, and not on the query.
	 */
	private baseConditions(owner: TOwner): SQL[] {
		const conditions: SQL[] = [this.rows.visible(owner)];
		if (this.deletedAtColumn) conditions.push(isNull(this.deletedAtColumn));
		return conditions;
	}

	/** The parent of a nested entity: only with a `parentColumn` and a `parentId`. */
	private parentCondition(parentId?: string): SQL[] {
		return this.parentColumn && parentId !== undefined ? [eq(this.parentColumn, parentId)] : [];
	}

	/** The parameters of a list as SQL, by `filterConfig`. */
	private filterConditions(query?: TQuery): SQL[] {
		if (!this.filterConfig || !query) return [];
		const q = query as Record<string, unknown>;
		const conditions: SQL[] = [];
		const { dateRange, overlap, exact, search } = this.filterConfig;

		// Each bound is a condition of its own: with one of them the period has no other end. If both
		// were needed for any, a request with one would get every record there is, and look answered.
		const from = typeof q.dateFrom === "string" ? new Date(q.dateFrom) : undefined;
		const to = typeof q.dateTo === "string" ? new Date(q.dateTo) : undefined;
		if (dateRange) {
			if (from) conditions.push(gte(dateRange, from));
			if (to) conditions.push(lte(dateRange, to));
		}
		if (overlap) {
			const [startCol, endCol] = overlap;
			if (to) conditions.push(lte(startCol, to));
			if (from) conditions.push(gte(endCol, from));
		}
		if (exact) {
			for (const key of Object.keys(exact) as (keyof TQuery)[]) {
				const column = exact[key];
				const value = q[key as string];
				if (!column || value === undefined || value === null) continue;
				// A list is several values of one parameter. An empty one doesn't narrow anything:
				// "nothing is chosen" means "no filter", and not "no records".
				if (Array.isArray(value)) {
					if (value.length > 0) conditions.push(inArray(column, value));
				} else {
					conditions.push(eq(column, value));
				}
			}
		}
		if (search && typeof q.search === "string" && q.search.length > 0) {
			const term = `%${escapeLike(q.search)}%`;
			// `ILIKE`, since `LIKE` of PostgreSQL always minds the case: a search for "smith" would not
			// find "Smith", and nothing would fail.
			const searchOr = or(...search.map((column) => ilike(column, term)));
			if (searchOr) conditions.push(searchOr);
		}
		return conditions;
	}
}
