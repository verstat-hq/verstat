// Models for tests: `@verstat/contract/testing`.
//
// An entry of its own and not a part of the root, on purpose: only whoever tests a mechanism that
// works with models needs them, and they have nothing to do in an application.

export {
	catalogFixture,
	childFixture,
	contactFixture,
	mutableFixture,
	noneFixture,
} from "./model-fixtures.js";
