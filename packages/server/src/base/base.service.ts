import {
	type AnyModel,
	type ApiResponse,
	type CollectionName,
	ErrorCode,
	ValidationErrorCode,
} from "@verstat/contract";
import type { Table } from "drizzle-orm";
import type { DbStatement, ServerDb } from "../db/types.js";
import { AppError } from "../errors/app-error.js";
import {
	isForeignKeyViolation,
	isUniqueViolation,
	violatedConstraint,
} from "../errors/db-errors.js";
import type { BaseRepository } from "./base.repository.js";
import { applyFieldMask, refuseRestrictedFilters, unreadableFields } from "./mask.js";

/**
 * The operations over the records of an entity, with hooks around a writing.
 *
 * Who the owner of the records is, the service doesn't know: it hands the owner on to the
 * repository. Every mutation here is one query and needs no unit of work; a service that has to
 * write several rows at once makes one itself, by `runAtomic`.
 *
 * `toEntity` is the only method a service must have: from a row of the table to what the API gives.
 */
export abstract class BaseService<
	TEntity,
	TRow,
	TCreate,
	TPatch,
	TQuery = unknown,
	TOwner = string,
> {
	/** The name of the collection, for `params.entity` of an error. */
	protected readonly collectionName: CollectionName;

	/** The model of the entity: the layer of masks reads the fields under a permission from it. */
	protected readonly model: AnyModel;

	/**
	 * Which field of the contract a constraint of uniqueness guards: the name of the constraint to
	 * the field.
	 *
	 * It matters for a race that was lost. Two equal requests both pass a check made beforehand, and
	 * the second one runs into the constraint of the database. A constraint declared here gives a 409
	 * with `IN_USE` on its field, the same error as the check would give. One that isn't declared
	 * gives a 409 without details: the name of a constraint doesn't name a field, and a guess would
	 * be a lie in the contract.
	 *
	 * The names are those in the database. A constraint without a name of its own gets one from
	 * PostgreSQL: `<table>_<columns>_key`.
	 */
	protected readonly uniqueConstraintFields: Readonly<Record<string, string>> = {};

	/**
	 * The permissions of whoever asks. An empty list is "none", and masks the most.
	 *
	 * So the default fails closed: a route that forgot to call `withAccess` gives masked values. With
	 * the opposite default, "nothing was said, so everything is allowed", each such lapse would be a
	 * leak, and sooner or later there is one.
	 */
	protected permissions: readonly string[] = [];

	constructor(
		protected readonly repository: BaseRepository<Table, TQuery, TOwner>,
		protected readonly db: ServerDb,
		// The model, and not the bare name of the collection: the service knows from it the name for
		// errors, the fields under a permission, and that the entity is read-only.
		model: AnyModel,
	) {
		this.collectionName = model.name;
		this.model = model;
		// Here a repository meets the model, and its filters the fields that not everybody may see. It is
		// a mistake of the code, so a service with one isn't made at all.
		refuseRestrictedFilters(model, repository);
	}

	/**
	 * Tells the service the permissions of whoever asks: by them it decides which fields to mask, and
	 * which not to change. The project counts them, and a route hands them over from the context of the
	 * request.
	 *
	 * It is a call of its own and not a parameter of the constructor: a service knows nothing of HTTP,
	 * and is made outside a request too, in a test or in a job of the background. There are no
	 * permissions there, which honestly means "mask everything, and change nothing that is masked".
	 *
	 * The permissions stay in the service, so a service is made for each request, and not once for all.
	 */
	withAccess(permissions: readonly string[] | undefined): this {
		this.permissions = permissions ?? [];
		return this;
	}

	/**
	 * A row as the API gives it, with the mask on it. It is the **only** way out for an entity of this
	 * service: every reading and every mutation returns it from here, so a new field under a
	 * permission is closed by a declaration in the model, with no endpoint changed.
	 */
	protected present(row: TRow): TEntity {
		return applyFieldMask(this.model, this.toEntity(row), this.permissions);
	}

	/**
	 * The same for an entity of **another** model that this service puts into its answer, such as the
	 * contacts inside a customer.
	 *
	 * Such an entity goes past `present`, since a mapper of its own makes it, and a mask left out here
	 * leaks the very value that its own endpoint hides. The permissions are the same: they belong to
	 * whoever asks, and not to a model.
	 */
	protected presentEmbedded<TEmbedded>(model: AnyModel, entity: TEmbedded): TEmbedded {
		return applyFieldMask(model, entity, this.permissions);
	}

	/** The list of the records of the owner. */
	async list(owner: TOwner, query?: TQuery): Promise<ApiResponse<TEntity[]>> {
		const rows = await this.repository.findAll(owner, query);
		return { data: rows.map((row) => this.present(row as TRow)), meta: {} };
	}

	/** One record, within its parent for a nested entity. `ENTITY_NOT_FOUND` when there is none. */
	async getById(owner: TOwner, id: string, parentId?: string): Promise<ApiResponse<TEntity>> {
		const row = await this.repository.findById(owner, id, parentId);
		if (!row) this.throwEntityNotFound(id);
		return { data: this.present(row as TRow), meta: {} };
	}

	/**
	 * The guard of read-only models.
	 *
	 * `readonly: true` declares an entity whose rows are made by a mechanism, such as an import or a
	 * calculation, and not by a person. Not mounting the routes of a writing isn't enough: a service
	 * can be called from the inside too, by another service or by a job, and such a call would write
	 * in silence.
	 *
	 * It is a plain error, a 500, and not a refusal: no request can come here from the outside, so the
	 * mistake is in the code of the server.
	 */
	private assertWritable(operation: string): void {
		if (this.model.readonly) {
			throw new Error(
				`The collection "${this.collectionName}" is read-only, and has no operation "${operation}": ` +
					"its rows are made by a mechanism, and not by a form.",
			);
		}
	}

	/** A creation. `RELATED_ENTITY_NOT_FOUND` when the data refer to a record that isn't there. */
	async create(owner: TOwner, data: TCreate): Promise<ApiResponse<TEntity>> {
		this.assertWritable("create");
		await this.beforeCreate?.(owner, data);

		const rows = await this.runMutation(
			this.repository.create(this.db, owner, this.toInsert(data)),
			() => this.throwRelatedEntityNotFound(),
		);
		const row = rows[0] as TRow;
		await this.afterCreate?.(owner, this.toEntity(row));
		return { data: this.present(row), meta: {} };
	}

	/**
	 * Refuses a change of a field that whoever asks can't read, before anything else is done. What
	 * they have seen is a mask, and a form sends it back as it was: written, it would take the place
	 * of the value. A value typed anew is refused as well: a mask with one character mended can't be
	 * told from it.
	 *
	 * A creation isn't refused: there is no value yet that a mask could replace.
	 */
	private assertReadable(data: TPatch): void {
		const fields = unreadableFields(this.model, data, this.permissions);
		if (fields.length === 0) return;
		throw new AppError(
			ErrorCode.Forbidden,
			403,
			`No permission to read ${fields.map((field) => `"${field}"`).join(", ")} of ` +
				`"${this.collectionName}", and so none to change it`,
		);
	}

	/**
	 * A change of the fields that were sent. `ENTITY_NOT_FOUND` when there is no such record,
	 * `FORBIDDEN` when a field is among them that whoever asks can't read.
	 */
	async patch(
		owner: TOwner,
		id: string,
		data: TPatch,
		parentId?: string,
	): Promise<ApiResponse<TEntity>> {
		this.assertWritable("patch");
		this.assertReadable(data);
		await this.beforePatch?.(owner, id, data);

		const insert = this.toInsert(data);
		// An empty `{}` passes the schema, where every field of a change is optional, but an `UPDATE`
		// without columns is an error of syntax. The record is given back as it is; `getById` answers
		// 404 when there is none.
		if (Object.keys(insert).length === 0) {
			return this.getById(owner, id, parentId);
		}

		// Looked for first, so that no mutation runs for a record that isn't there or isn't theirs.
		const existing = await this.repository.findById(owner, id, parentId);
		if (!existing) this.throwEntityNotFound(id);

		const [row] = await this.runMutation(
			this.repository.update(this.db, owner, id, insert, parentId),
			() => this.throwRelatedEntityNotFound(),
		);
		// The row may have gone between the two queries: that is a 404 too.
		if (!row) this.throwEntityNotFound(id);
		await this.afterPatch?.(owner, this.toEntity(row));
		return { data: this.present(row), meta: {} };
	}

	/** A deletion, soft or not by the repository. `ENTITY_NOT_FOUND` when there is no such record. */
	async delete(
		owner: TOwner,
		id: string,
		parentId?: string,
	): Promise<ApiResponse<{ success: true }>> {
		this.assertWritable("delete");
		await this.beforeDelete?.(owner, id);

		// A record deleted softly isn't found, so a second deletion of it is a 404 as well.
		const existing = await this.repository.findById(owner, id, parentId);
		if (!existing) this.throwEntityNotFound(id);

		// In a deletion a broken foreign key means that other records refer to this one.
		const rows = await this.runMutation(this.repository.delete(this.db, owner, id, parentId), () =>
			this.throwEntityInUse(id),
		);
		// The row may have gone between the two queries: that is a 404 too.
		if (rows.length === 0) this.throwEntityNotFound(id);

		return { data: { success: true }, meta: {} };
	}

	/**
	 * Runs a mutation and turns what the database refused into an error of the contract. What a broken
	 * foreign key means depends on the operation: in a deletion others refer to the record, in a
	 * creation or a change the record refers to nothing. Left as it is, either would reach the handler
	 * of errors as a 500, and a client couldn't tell a refusal by the rules from a failure.
	 */
	private async runMutation(
		mutation: DbStatement,
		onForeignKeyViolation: () => never,
	): Promise<TRow[]> {
		try {
			return (await mutation) as TRow[];
		} catch (error) {
			if (isForeignKeyViolation(error)) onForeignKeyViolation();
			if (isUniqueViolation(error)) this.throwUniqueViolation(violatedConstraint(error));
			throw error;
		}
	}

	/**
	 * Throws a 409 `VALIDATION_ERROR`: there is such a record already. The field is named, with
	 * `IN_USE`, when its constraint is in `uniqueConstraintFields`; otherwise there are no details.
	 */
	protected throwUniqueViolation(constraint: string | undefined): never {
		const fields = this.uniqueConstraintFields;
		const field =
			constraint !== undefined && Object.hasOwn(fields, constraint)
				? fields[constraint]
				: undefined;
		throw new AppError(
			ErrorCode.ValidationError,
			409,
			`"${this.collectionName}" already has a record with this value`,
			field === undefined
				? undefined
				: [
						{
							field,
							code: ValidationErrorCode.InUse,
							params: { entity: this.collectionName },
						},
					],
		);
	}

	/**
	 * Throws a 400 `RELATED_ENTITY_NOT_FOUND`: the data refer to a record that isn't there.
	 *
	 * There are no details: PostgreSQL names the constraint and not the field, a model doesn't declare
	 * its references, and a field guessed would be a lie in the contract.
	 */
	protected throwRelatedEntityNotFound(): never {
		throw new AppError(
			ErrorCode.RelatedEntityNotFound,
			400,
			`Related entity referenced by "${this.collectionName}" does not exist`,
		);
	}

	/** Throws a 409 `ENTITY_IN_USE`: the record is there, and others refer to it. */
	protected throwEntityInUse(id: string): never {
		throw new AppError(ErrorCode.EntityInUse, 409, undefined, [
			{
				field: "id",
				code: ValidationErrorCode.InUse,
				params: { entity: this.collectionName, id },
			},
		]);
	}

	/** Throws a 404 `ENTITY_NOT_FOUND`, with the entity and the id in the details. */
	protected throwEntityNotFound(id: string): never {
		throw new AppError(ErrorCode.EntityNotFound, 404, undefined, [
			{
				field: "id",
				code: ValidationErrorCode.NotFound,
				params: { entity: this.collectionName, id },
			},
		]);
	}

	// --- What a service must have ---

	/** From a row to what the API gives: dates as strings, internal columns left out. */
	protected abstract toEntity(row: TRow): TEntity;

	// --- What a service may have ---

	/**
	 * The way back from `toEntity`: from the checked data of a request to the values of the table. By
	 * default they are the same; a service with a date in a column of `Date` turns the string into it.
	 */
	protected toInsert(data: TCreate | TPatch): Record<string, unknown> {
		return data as Record<string, unknown>;
	}

	// `after…` gets the record without the mask: the mask is for whoever asked, while a hook works
	// inside, and a message to `+38••••••567` reaches nobody.
	protected beforeCreate?(owner: TOwner, data: TCreate): Promise<void>;
	protected afterCreate?(owner: TOwner, entity: TEntity): Promise<void>;
	protected beforePatch?(owner: TOwner, id: string, data: TPatch): Promise<void>;
	protected afterPatch?(owner: TOwner, entity: TEntity): Promise<void>;
	protected beforeDelete?(owner: TOwner, id: string): Promise<void>;
}
