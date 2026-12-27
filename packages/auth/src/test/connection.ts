/**
 * The database of the tests: named by `TEST_DATABASE_URL`, or else the service database `postgres` of
 * a local server. Every run makes schemas of its own there and drops them, and touches nothing else.
 */
export const TEST_DATABASE = process.env.TEST_DATABASE_URL || "postgres://localhost:5432/postgres";
