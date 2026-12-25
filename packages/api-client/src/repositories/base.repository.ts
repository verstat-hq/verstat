import type { AnyModel, ApiResponse, CollectionName } from "@verstat/contract";
import type {
	ApiModule,
	InferCreate,
	InferEntity,
	InferPatch,
	InferQuery,
	ItemIds,
	ListIds,
	PlaceOf,
} from "../api/index.js";
import { COMPUTED_KEY, type RepositoryOptions, type RepositoryRequestOptions } from "./types.js";

/**
 * The records of one collection, as the hooks see them: they know this class, and not where the
 * records come from. Every reading and writing goes to the `ApiModule`. What a repository adds is
 * the fields counted in the browser, the same for every screen, their removal from the body of a
 * writing, and the guard of read-only models.
 *
 * It doesn't catch errors: they go up to the hooks. The repositories of certain entities live in the
 * project, not here.
 *
 * Every record that leaves a repository goes through `mapEntity`, so that no screen counts the same
 * thing in its own way. What belongs to the wire, such as the time zone of a date, isn't done here:
 * it has to be the same in a body and in an answer, and a repository doesn't write bodies.
 */
export abstract class BaseRepository<M extends AnyModel, TOwner extends object> {
	constructor(
		protected readonly apiModule: ApiModule<M, TOwner>,
		protected readonly options: RepositoryOptions<InferEntity<M>> = {},
	) {}

	/** Whose the data are: a hook asks for the owner before every request. */
	get place(): PlaceOf<TOwner> {
		return this.apiModule.place;
	}

	/** The name of the collection: a hook gives it to the channel of errors. */
	get collection(): CollectionName {
		return this.apiModule.collection;
	}

	/**
	 * The field by which a record is known in another system, or `undefined`.
	 *
	 * A repository has no use for it, and only hands it to a hook, which has no other way to the
	 * model. The model itself isn't given out, or its schemas would be open to every screen.
	 */
	get naturalKey(): string | undefined {
		return this.apiModule.naturalKey;
	}

	/**
	 * The guard of read-only models.
	 *
	 * With `readonly: true` a model says that a mechanism makes the records, such as an import or a
	 * computation, and not a form. Its `createSchema` and `patchSchema` are derived all the same, so
	 * the types don't stop a writing. This is the one way by which a front end can write, so the
	 * writing is refused here.
	 *
	 * It throws before a request, and doesn't wait for a refusal of the server: to write into such a
	 * collection is a mistake in the code, and it has to be seen at once.
	 */
	private assertWritable(operation: string): void {
		if (this.apiModule.isReadonly) {
			throw new Error(
				`The collection "${this.collection}" is read-only, and has no operation "${operation}": ` +
					"a mechanism makes its records, and not a form.",
			);
		}
	}

	async getAll(
		ids: ListIds<M, TOwner>,
		query?: InferQuery<M>,
		options?: RepositoryRequestOptions,
	): Promise<ApiResponse<InferEntity<M>[]>> {
		const response = await this.apiModule.getAll(ids, query, { signal: options?.signal });
		return this.mapList(response);
	}

	async getById(
		ids: ItemIds<M, TOwner>,
		options?: RepositoryRequestOptions,
	): Promise<ApiResponse<InferEntity<M>>> {
		const response = await this.apiModule.getById(ids, { signal: options?.signal });
		return this.mapOne(response);
	}

	/**
	 * The answer of a writing goes through `mapEntity` like that of a reading. Otherwise a record just
	 * saved would differ from itself once the list is read again.
	 */
	async create(
		ids: ListIds<M, TOwner>,
		data: InferCreate<M>,
		options?: RepositoryRequestOptions,
	): Promise<ApiResponse<InferEntity<M>>> {
		this.assertWritable("create");
		const response = await this.apiModule.create(ids, this.stripComputed(data), {
			signal: options?.signal,
		});
		return this.mapOne(response);
	}

	async update(
		ids: ItemIds<M, TOwner>,
		data: InferPatch<M>,
		options?: RepositoryRequestOptions,
	): Promise<ApiResponse<InferEntity<M>>> {
		this.assertWritable("update");
		const response = await this.apiModule.update(ids, this.stripComputed(data), {
			signal: options?.signal,
		});
		return this.mapOne(response);
	}

	delete(
		ids: ItemIds<M, TOwner>,
		options?: RepositoryRequestOptions,
	): Promise<ApiResponse<{ success: true }>> {
		this.assertWritable("delete");
		return this.apiModule.delete(ids, { signal: options?.signal });
	}

	/** Puts one record through `mapEntity`; without it, the answer comes back as it is. */
	private mapOne(response: ApiResponse<InferEntity<M>>): ApiResponse<InferEntity<M>> {
		const map = this.options.mapEntity;
		return map ? { ...response, data: map(response.data) } : response;
	}

	/** The same for a list. Without `mapEntity` the list isn't copied. */
	private mapList(response: ApiResponse<InferEntity<M>[]>): ApiResponse<InferEntity<M>[]> {
		const map = this.options.mapEntity;
		return map ? { ...response, data: response.data.map(map) } : response;
	}

	/**
	 * Takes what was counted in the browser out of a body. A form often spreads the whole record into
	 * `create` or `update`, and without this the counted fields would go to the server.
	 */
	private stripComputed<T>(data: T): T {
		if (!data || typeof data !== "object" || !(COMPUTED_KEY in data)) return data;
		const { [COMPUTED_KEY]: _computed, ...rest } = data as Record<string, unknown>;
		return rest as T;
	}
}
