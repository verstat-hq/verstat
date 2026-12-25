// The base of a server of Verstat: records are stored in a database and given through an API.
//
// It has the frame of an API with one form of errors, a repository and a service, the check of
// requests, the guards, and the runner of migrations. Who uses the server it doesn't know: sign-in
// is plugged into `createApi`, and the owner of the records into `RowsOf`. It has no tables, and no
// entity of a product. The connection to the database is made by the application.
//
// The columns shared by tables are in `@verstat/server/columns`, the runner of migrations in
// `@verstat/server/migrator`, the stand for tests in `@verstat/server/testing`.

export { applyFieldMask, BaseRepository, BaseService, maskValue } from "./base/index.js";
export type { RowsOf } from "./base/rows.js";
export { sharedRows } from "./base/shared-rows.js";
export type { FilterConfig } from "./base/types.js";
export {
	type CollectionRoutePath,
	collectionRoute,
} from "./collection-route.js";
export { configureServer, type ServerConfig, trustsProxy } from "./configure.js";
export {
	type ApiAuth,
	createApi,
	type GuardedApiOptions,
	type PublicApiOptions,
} from "./create-api.js";
export { runAtomic } from "./db/atomic.js";
export { newEntityId } from "./db/ids.js";
export type { DbResolver, DbStatement, ServerDb } from "./db/types.js";
export { AppError, throwIfIssues } from "./errors/app-error.js";
export {
	isForeignKeyViolation,
	isUniqueViolation,
	violatedConstraint,
} from "./errors/db-errors.js";
export { API_METHODS, createApiCors } from "./middleware/cors.js";
export { createCrossSiteGuard } from "./middleware/cross-site.js";
export { createErrorHandler } from "./middleware/error-handler.js";
export {
	clientAddress,
	createRateCounter,
	createRateLimit,
	type RateLimitOptions,
	type RateVerdict,
} from "./middleware/rate-limit.js";
export { requirePermission } from "./middleware/require-permission.js";
export { notFoundResponse } from "./not-found.js";
export { validate } from "./validation.js";
