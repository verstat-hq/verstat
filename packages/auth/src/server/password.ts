import { randomBytes, timingSafeEqual } from "node:crypto";

// The hash of a password: PBKDF2 with SHA-256, by WebCrypto. The algorithm and the number of
// iterations are written inside the hash, so either can be changed without resetting the passwords:
// the hash of a person is made anew at their next signing in.

const ALGORITHM = "pbkdf2-sha256";
export const PBKDF2_ITERATIONS = 100_000;
const SALT_BYTES = 16;
const HASH_BYTES = 32;

async function derive(password: string, salt: Uint8Array, iterations: number): Promise<Buffer> {
	const key = await crypto.subtle.importKey(
		"raw",
		new TextEncoder().encode(password),
		"PBKDF2",
		false,
		["deriveBits"],
	);
	const bits = await crypto.subtle.deriveBits(
		{ name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations },
		key,
		HASH_BYTES * 8,
	);
	return Buffer.from(bits);
}

/** The form: `pbkdf2-sha256$<iterations>$<salt in base64url>$<hash in base64url>`. */
export async function hashPassword(
	password: string,
	iterations: number = PBKDF2_ITERATIONS,
): Promise<string> {
	const salt = randomBytes(SALT_BYTES);
	const hash = await derive(password, salt, iterations);
	return [
		ALGORITHM,
		String(iterations),
		salt.toString("base64url"),
		hash.toString("base64url"),
	].join("$");
}

export interface PasswordCheck {
	valid: boolean;
	/** The hash was made with fewer iterations: make it anew when the person signs in. */
	needsRehash: boolean;
}

export async function verifyPassword(password: string, stored: string): Promise<PasswordCheck> {
	const [algorithm, iterationsRaw, saltRaw, hashRaw] = stored.split("$");
	const iterations = Number(iterationsRaw);
	if (algorithm !== ALGORITHM || !Number.isInteger(iterations) || !saltRaw || !hashRaw) {
		return { valid: false, needsRehash: false };
	}
	const expected = Buffer.from(hashRaw, "base64url");
	const actual = await derive(password, Buffer.from(saltRaw, "base64url"), iterations);
	return {
		// Compared in a constant time. The function doesn't take values of different lengths.
		valid: expected.length === actual.length && timingSafeEqual(expected, actual),
		needsRehash: iterations < PBKDF2_ITERATIONS,
	};
}
