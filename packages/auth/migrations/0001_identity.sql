-- THE PATTERN OF VERSTAT. This file isn't applied to any database.
-- An application copies it into its own directory of migrations, under its own next number, and
-- keeps the end of the name, `identity`. How migrations are written and applied:
-- node_modules/@verstat/server/docs/migrations.md. How this one is taken:
-- node_modules/@verstat/auth/docs/install.md.
--
-- Identity: the people, their ways to sign in, and their sessions. The tables are declared in
-- `@verstat/auth/schema`, and every project with this sign-in needs them.
--
-- THE MOMENTS ARE `timestamptz(3)`, and not a number. The type matters: `INTEGER` in PostgreSQL is
-- an int4 with a ceiling of 2 147 483 647, while `Date.now()` is about 1.79 × 10¹², so the
-- `CREATE TABLE` would pass, and the first `INSERT` would fail. Milliseconds are chosen on purpose:
-- it is what a `Date` of the application holds, so nothing is dropped when it is written. The zone
-- has to be there, `timestamptz` and not `timestamp`: without it PostgreSQL drops the offset of an
-- ISO string that comes, and gives back a moment moved by the zone of the process, with no error.

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  is_platform_admin BOOLEAN NOT NULL DEFAULT FALSE,
  email_verified_at TIMESTAMPTZ(3),
  created_at TIMESTAMPTZ(3) NOT NULL,
  updated_at TIMESTAMPTZ(3) NOT NULL
);

CREATE TABLE user_identities (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  provider_user_id TEXT,
  password_hash TEXT,
  created_at TIMESTAMPTZ(3) NOT NULL,
  updated_at TIMESTAMPTZ(3) NOT NULL,
  CONSTRAINT uq_user_identities_user_provider UNIQUE (user_id, provider),
  CONSTRAINT uq_user_identities_provider_external UNIQUE (provider, provider_user_id)
);

-- Only the SHA-256 of a token is kept: a session is the access itself, and a leaked dump of the
-- database must not let anybody in.
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ(3) NOT NULL,
  created_at TIMESTAMPTZ(3) NOT NULL,
  updated_at TIMESTAMPTZ(3) NOT NULL
);

CREATE INDEX idx_user_identities_user_id ON user_identities(user_id);
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
