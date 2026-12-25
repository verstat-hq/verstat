import { expect, test } from "vitest";
import { ErrorCode, TransportErrorCode } from "./codes.js";

// The two lists live apart: ErrorCode is what a server may give, TransportErrorCode is what happened
// before its answer. But on a front end both come in one field, and a product keeps their texts by
// one key, such as `errors.<CODE>`. A value in both lists would cover a translation in silence.
test("ErrorCode and TransportErrorCode have no value in common", () => {
	const backendCodes = Object.values(ErrorCode);
	const transportCodes: string[] = Object.values(TransportErrorCode);

	const collisions = backendCodes.filter((code) => transportCodes.includes(code));
	expect(collisions).toEqual([]);
});
