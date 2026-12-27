/**
 * The tables of sign-in: the people, their ways to sign in and their sessions. A project takes them
 * into its own schema, `export * from "@verstat/auth/schema"`. The SQL that makes them is the
 * pattern `migrations/0001_identity.sql` of the package: a project copies it into its migrations,
 * and applies its copy.
 */
export * from "./sessions.schema.js";
export * from "./user-identities.schema.js";
export * from "./users.schema.js";
