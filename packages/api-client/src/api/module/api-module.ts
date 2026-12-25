import {
	type AnyModel,
	type ApiResponse,
	type CollectionName,
	type ListMethod,
	listMethodOf,
} from "@verstat/contract";
import { getApiClient } from "../current-client.js";
import type { ApiClient, RequestOptions } from "../transport/index.js";
import { type EntityPathConfig, fromModel } from "./from-model.js";
import type { InferCreate, InferEntity, InferPatch, InferQuery, ItemIds, ListIds } from "./ids.js";
import type { PlaceOf } from "./place.js";

/**
 * The requests to one collection. It takes any model made by `defineModel`, and derives the types of
 * the bodies and the nesting of the address from it. A subclass with the methods of a certain entity
 * lives in the project, not here.
 */
export class ApiModule<M extends AnyModel, TOwner extends object> {
	protected readonly pathConfig: EntityPathConfig;

	constructor(
		protected readonly model: M,
		/** Whose the data are and where they lie. It can't be forgotten: without it nothing compiles. */
		readonly place: PlaceOf<TOwner>,
		/** A client of its own instead of the common one: a stub in a test, or a second server. */
		private readonly ownClient?: ApiClient,
	) {
		this.pathConfig = fromModel(model);
	}

	/**
	 * The client of a request. The common one is taken at the moment of the request, so a module may
	 * be declared before the application has called `configureApiClient`.
	 */
	protected get apiClient(): ApiClient {
		return this.ownClient ?? getApiClient();
	}

	/** The name of the collection, which is its segment of the address too. */
	get collection(): CollectionName {
		return this.pathConfig.name;
	}

	/**
	 * The model is declared read-only.
	 *
	 * The flag is given out, and not the model: a repository needs just this, and a public model
	 * would open its schemas to everybody who has the module.
	 */
	get isReadonly(): boolean {
		return this.model.readonly;
	}

	/**
	 * The field by which a record is known in another system, or `undefined` when there is none.
	 *
	 * It is given out for the same reason as `isReadonly`: a hook needs one name, and not the whole
	 * model. By it the hook decides whether to build the second index of a list.
	 */
	get naturalKey(): string | undefined {
		return this.model.naturalKey;
	}

	/**
	 * The method a list is read by, `GET` or `QUERY`, as the contract says. It is public, as
	 * `buildUrl` is, for a test of the project that compares what is sent with the routes of the
	 * server: the method, and not the path alone.
	 */
	get listMethod(): ListMethod {
		return listMethodOf(this.model);
	}

	/**
	 * The address of the collection or of one record. It is public for the test that compares it with
	 * the routes of the server. The methods below can't get to a nested collection without its parent,
	 * since `ListIds` asks for it; a direct call can, and it throws.
	 */
	buildUrl(ids: TOwner & { parentEntityId?: string; entityId?: string }): string {
		const { parentEntityId, entityId } = ids;
		const segments: string[] = [this.place.base(ids)];

		if (this.pathConfig.parent !== undefined) {
			if (!parentEntityId) {
				throw new Error(
					`\`parentEntityId\` is required for nested collection "${this.pathConfig.name}"`,
				);
			}
			segments.push(this.pathConfig.parent, parentEntityId);
		}

		segments.push(this.pathConfig.name);

		if (entityId) segments.push(entityId);

		return segments.join("/");
	}

	getAll(
		ids: ListIds<M, TOwner>,
		query?: InferQuery<M>,
		options?: RequestOptions,
	): Promise<ApiResponse<InferEntity<M>[]>> {
		const url = this.buildUrl(ids);
		return this.listMethod === "QUERY"
			? this.apiClient.query<InferEntity<M>[]>(url, query ?? {}, options)
			: this.apiClient.get<InferEntity<M>[]>(url, query, options);
	}

	getById(ids: ItemIds<M, TOwner>, options?: RequestOptions): Promise<ApiResponse<InferEntity<M>>> {
		return this.apiClient.get<InferEntity<M>>(this.buildUrl(ids), undefined, options);
	}

	create(
		ids: ListIds<M, TOwner>,
		data: InferCreate<M>,
		options?: RequestOptions,
	): Promise<ApiResponse<InferEntity<M>>> {
		return this.apiClient.post<InferEntity<M>, InferCreate<M>>(this.buildUrl(ids), data, options);
	}

	update(
		ids: ItemIds<M, TOwner>,
		data: InferPatch<M>,
		options?: RequestOptions,
	): Promise<ApiResponse<InferEntity<M>>> {
		return this.apiClient.patch<InferEntity<M>, InferPatch<M>>(this.buildUrl(ids), data, options);
	}

	delete(
		ids: ItemIds<M, TOwner>,
		options?: RequestOptions,
	): Promise<ApiResponse<{ success: true }>> {
		return this.apiClient.del<{ success: true }>(this.buildUrl(ids), options);
	}
}
