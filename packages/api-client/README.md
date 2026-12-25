# @verstat/api-client

The data of a front end in the [Verstat](https://github.com/verstat-hq/verstat) framework: a React application reads and saves records through an API, its own or a foreign one.

- `ApiModule` — the requests to a collection. The address, the method of a list and the types of the bodies come from the model of the entity, made by `defineModel` of `@verstat/contract`.
- `useEntity` — the hook of a collection: the records, the methods to read and to save them, the flags and the errors. A newer reading cancels the one before it, and a change of the owner of the data clears what was read.
- `ApiClient` — the interface behind which a server stands. `FetchApiClient` is for a server that answers in the form of the contract; for a foreign one a project writes a class with five methods, and nothing else changes.
- `PlaceOf` — whose the data are, and where they lie: a company, the person who signed in, nobody at all.
- One form of an error, `ApiError`, whatever the client has thrown: an error of a field goes to its control, any other to one channel, and a cancelled request nowhere.

The package knows nothing of sign-in, tenants and permissions, and draws nothing. It holds no copy of the data between the screens: every reading asks the server.

```ts
import { ApiModule, BaseRepository, configureApiClient, FetchApiClient, useEntity } from "@verstat/api-client";
import { companyPlace, type CompanyOwner } from "./company";
import { serviceModel } from "@acme/domain";

configureApiClient({ client: new FetchApiClient({ baseUrl: "https://api.example.com" }) });

class ServicesRepository extends BaseRepository<typeof serviceModel, CompanyOwner> {}
const servicesRepository = new ServicesRepository(new ApiModule(serviceModel, companyPlace));

export const useServices = () => useEntity(servicesRepository);
```

## How a project gets it

Give your agent a link to the Verstat repository and ask it to add the data of a front end of Verstat to your project. The agent installs this package at an exact version and follows `docs/install.md`. It needs React 19, `@verstat/contract` and zod 4 in the project.

## Contents

- `dist/` — the code, ES modules with their types.
- `AGENTS.md` — the digest of its rules, which a project imports into every session of its agent.
- `docs/api-client.md` — what the package gives and how its parts stand together; `docs/reading-and-saving.md` — the way of a record from a screen to the server and back; `docs/server.md` — your own server, and a foreign one; `docs/owner.md` — whose the data are; `docs/errors.md` — errors and cancelling; `docs/methods.md` — a method of an entity beside the usual ones; `docs/install.md` — how the agent installs it; `docs/upgrades/` — the upgrade note of every version.
- `docs/MAP.md` — the map of the package's documents.

## License

[MIT](LICENSE)
