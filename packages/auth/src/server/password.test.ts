import { describe, expect, it } from "vitest";
import { hashPassword, PBKDF2_ITERATIONS, verifyPassword } from "./password.js";

describe("hashPassword / verifyPassword", () => {
	it("takes the right password", async () => {
		const hash = await hashPassword("correct horse battery staple");
		const check = await verifyPassword("correct horse battery staple", hash);
		expect(check).toEqual({ valid: true, needsRehash: false });
	});

	it("refuses a wrong password", async () => {
		const hash = await hashPassword("correct horse battery staple");
		const check = await verifyPassword("Tr0ub4dor&3", hash);
		expect(check.valid).toBe(false);
	});

	it("the hash describes itself: pbkdf2-sha256$iterations$salt$hash", async () => {
		const hash = await hashPassword("secret-password");
		const [algorithm, iterations, salt, digest] = hash.split("$");
		expect(algorithm).toBe("pbkdf2-sha256");
		expect(Number(iterations)).toBe(PBKDF2_ITERATIONS);
		expect(salt).toBeTruthy();
		expect(digest).toBeTruthy();
	});

	it("the salt is random: the same passwords give different hashes", async () => {
		const [a, b] = await Promise.all([
			hashPassword("same-password"),
			hashPassword("same-password"),
		]);
		expect(a).not.toBe(b);
	});

	it("marks a hash with fewer iterations to be made anew", async () => {
		const legacyHash = await hashPassword("secret-password", PBKDF2_ITERATIONS / 2);
		const check = await verifyPassword("secret-password", legacyHash);
		expect(check).toEqual({ valid: true, needsRehash: true });
	});

	it("refuses a hash of an unknown form, with no exception", async () => {
		const check = await verifyPassword("secret-password", "argon2id$whatever");
		expect(check).toEqual({ valid: false, needsRehash: false });
	});
});
