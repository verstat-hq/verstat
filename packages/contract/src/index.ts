// The contract of data of Verstat: the language in which models are described, the form of the
// answers of an API, and the common errors — everything two sides have to agree on. The same code
// runs on a server and in a browser. It holds no server and no interface, no tenant and no
// permission, and not a single entity: a product declares its entities in its own domain package.

export type { HealthResponse } from "./api/health.js";
export type {
	ApiErrorResponse,
	ApiResponse,
	ResponseMeta,
	SyncStatus,
	ValidationErrorDetail,
} from "./api/response.js";
export { ErrorCode, TransportErrorCode, ValidationErrorCode } from "./errors/codes.js";
export { indexedPrefix, prefixIssues } from "./errors/validation-issues.js";
export { formatFieldPath, formatZodIssues } from "./errors/zod-issues.js";
export type { CollectionName } from "./model/collection-name.js";
export {
	type AnyModel,
	type CatalogModel,
	defineModel,
	type FilterConfig,
	type MutableModel,
	type SyncConfig,
} from "./model/define-model.js";
export { enumValues } from "./model/enum-values.js";
export { type ListMethod, listMethodOf } from "./model/list-method.js";
export { SyncKind } from "./model/sync-kind.js";
export { softDeleteField, systemFields } from "./model/system-fields.js";
