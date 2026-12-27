---
type: module
description: What @verstat/api-client gives and how a project uses it — the requests to a collection from the model of an entity, the hook useEntity with the records, the flags and the errors, the interface ApiClient behind which any server stands, PlaceOf for whose the data are, and one form of an error — with the boundary of the package and the four layers it is made of. Read before you connect a front end to an API, or read or save records in it.
related: [node_modules/@verstat/api-client/docs/reading-and-saving.md, node_modules/@verstat/api-client/docs/server.md, node_modules/@verstat/api-client/docs/owner.md, node_modules/@verstat/api-client/docs/errors.md, node_modules/@verstat/api-client/docs/methods.md, node_modules/@verstat/api-client/docs/install.md, node_modules/@verstat/contract/docs/models.md]
---

# @verstat/api-client

A front end takes this package to read and to save records through an API, its own or a foreign one. An entity is described once, by its model of `@verstat/contract`; from the model come the address of the collection, the method its list is read by, and the types of the bodies and of the answers. A screen gets one hook for a collection.

Take it in a project with a server of its own, and in one that is only a front end on top of somebody else's API: for the second you write one class, the client, and the rest is the same.

## The boundary of the package

- It gives the way of a record between a screen and an API: the address, the request, the form of an answer, the errors, the cancelling, and the state of a hook.
- It never knows who the owner of the data is: a company, the person who signed in, a workspace. The project says it by an object of the type `PlaceOf`: `node_modules/@verstat/api-client/docs/owner.md`.
- It holds no session, no sign-in, no tenant and no permission. The requests of signing in have no model behind them: the application writes them itself, or takes `@verstat/auth`.
- It draws nothing. It says nothing to a person either: it gives codes, and the words are in the dictionaries of the product.
- It keeps no copy of the data between the screens: every reading asks the server, and two hooks of one collection hold two lists.

## The four layers

```
a screen            gathers the parameters, and decides itself when to read
   │
the hook of an      useOrders(), one line on top of useEntity
entity              holds the records and the flags, cancels, reports the errors
   │
the repository      OrdersRepository: adds the fields counted in the browser
   │
the API module      ApiModule: the address, the method and the types, from the model
   │
the client          FetchApiClient, or a class of yours: the network
```

Each layer knows only the one below it. A screen calls the hook of an entity, and never a repository, an `ApiModule` or the client: it is the hook that cancels, keeps the flags and reports the errors.

## Interface

| What | Names |
|---|---|
| The setup of an application | `configureApiClient`, `ApiClientConfig` |
| The server | `FetchApiClient`, `ApiClientOptions`, `ApiClient`, `RequestOptions`, `getApiClient` |
| The requests to a collection | `ApiModule`, `PlaceOf`, `fromModel`, `EntityPathConfig` |
| The types derived from a model | `InferEntity`, `InferCreate`, `InferPatch`, `InferQuery`, `ListIds`, `ItemIds` |
| The repository | `BaseRepository`, `RepositoryOptions`, `RepositoryRequestOptions`, `EntityMapper`, `COMPUTED_KEY`, `Computed` |
| The hook of a collection | `useEntity`, `UseEntityOptions`, `UseEntityResult` |
| The hooks for a method of your own | `useReadRunner`, `ReadRunner`, `useMutationRunner`, `MutationRunner`, `MutationFlags`, `MutationKind`, `useResetOnKeyChange` |
| Errors | `ApiError`, `normalizeApiError`, `toFieldErrors`, `reportApiError`, `ApiErrorHandler`, `ApiErrorReport`, `DataOperation` |
| A reason to read again | `DataKeyProvider`, `DataKeyProviderProps`, `useDataKey` |

`InferEntity` is the record, the output of the schema of the model: its defaults are filled in and its branded types are there. `InferCreate` and `InferPatch` are the input: a field with a default is optional in a body, and an amount of money is a plain string, since it is the server that parses it.

## An entity, whole

The model is in the domain package of the product, and the rest is in the application: a repository and a hook.

```ts
// entities/services/data.ts
import { ApiModule, BaseRepository, type UseEntityResult, useEntity } from "@verstat/api-client";
import { serviceModel } from "@acme/domain";
import { type CompanyOwner, companyPlace } from "../../company";

class ServicesRepository extends BaseRepository<typeof serviceModel, CompanyOwner> {}

const servicesRepository = new ServicesRepository(new ApiModule(serviceModel, companyPlace));

export function useServices(): UseEntityResult<typeof serviceModel> {
	return useEntity(servicesRepository);
}
```

- `ApiModule` takes the model and the place of the data. It needs no subclass while the entity has no methods of its own.
- `BaseRepository` is abstract, so a repository is a class of the project, an empty one for a start.
- All of it may be declared when a file is loaded, before the application is set up: the client is taken at the moment of a request.

How a screen uses the hook, and what happens on the way: `node_modules/@verstat/api-client/docs/reading-and-saving.md`.

## Running

There is nothing to run: a project imports the package. It is installed by `node_modules/@verstat/api-client/docs/install.md`, and set up by one call, `configureApiClient`: `node_modules/@verstat/api-client/docs/server.md`.

## The tests a project keeps

- **The addresses and the methods.** `buildUrl` and `listMethod` of an `ApiModule` are public for it: where the server is yours, go over the modules and compare both with the routes the server mounts. Compare with the list of routes, and not by sending requests: a server that asks for a session answers 401 to any path, a wrong one too.
- **A hook of an entity** is tested with a client of its own, the third argument of `ApiModule`: an object with the methods the test needs. The rest of the chain is real then.
