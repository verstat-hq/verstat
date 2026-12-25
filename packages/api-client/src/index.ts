// The data of a front end: it reads and saves records through an API, your own or a foreign one.
//
// What is held here is the way from a call of a screen to a request and back: the address, the
// request, the form of an answer, the errors, the cancelling, and the state of a hook. No sign-in,
// no tenant and no component: whose the data are, a project says by its `PlaceOf`, and which server
// answers, by its `ApiClient`.

export * from "./api/index.js";
export { DataKeyProvider, type DataKeyProviderProps, useDataKey } from "./context/data-key.js";
export * from "./hooks/index.js";
export * from "./repositories/index.js";
