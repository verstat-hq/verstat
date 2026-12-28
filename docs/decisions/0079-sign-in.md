---
type: decision
description: Sign-in is one package for both sides, @verstat/auth — the routes, the sessions and the tables of a server, the session on a front end and the finished screens — with an entry for each side; why it isn't two packages; that it knows nothing of tenants and assistants; a foreign server behind a port; a session kept in the database behind a cookie and not a token that describes itself; signing in in place of the closed screen; a 401 that makes the front end ask; the styles of the screens in one line of CSS; what was settled in it before it is published; and what is put off, a stronger hash and the check against leaked passwords, with the reasons. Read before changing what the package gives, how people sign in, or the hash of a password.
status: accepted
date: 2026-12-27
related: [docs/decisions/0031-code-in-layers.md, docs/decisions/0040-moving-values-and-i18n.md, docs/decisions/0041-packages-built-by-tsc.md, docs/decisions/0043-package-boundaries.md, docs/decisions/0044-rules-a-package-brings.md, docs/decisions/0056-framework-site.md, docs/decisions/0066-data-of-a-front-end.md, docs/decisions/0067-base-of-a-server.md, docs/decisions/0068-owner-of-the-records.md, docs/decisions/0070-migrations-by-hand.md, docs/package-boundaries.md, packages/auth/docs/auth.md, packages/auth/docs/server.md, packages/auth/docs/session-port.md]
---

# 0079. Sign-in is one package for both sides, and knows only who has come

## Context

A project has to know who uses it. In the repository the framework came from, sign-in lay in two packages, that of the server and that of the front end, together with tenants and the connection of assistants, and its screens were copies in each application. A project without tenants ([0031](0031-code-in-layers.md)) couldn't take it, and neither could a front end on top of a server that somebody else has written: the second needs the session and the screens, and none of the rest.

How people sign in there was decided on 2026-07-20 and mended since: by an email and a password, with sessions in the database. That decision came with the code, and is recorded here with it. The package was put together and tried in that repository first, on the applications that use it, and moved here on the maintainer's word of 2026-12-27.

## Options

### One package, or one for each side

- **Two,** as the base of a server and the data of a front end are: a project installs only what it runs.
- But the routes and their client change together: an address, the form of an answer, a code of a refusal. In two packages nothing but care would keep them in step, and a test of both would belong to neither.
- **One,** with an entry for each side and the libraries of both as optional peer dependencies: one test runs the client against the real routes. A package manager then doesn't say which library is missing. The import does.

### The session: a token that describes itself, or a record in the database

- **A signed token** needs no reading of the database at a request. It also can't be taken back: signing out and the change of a password work only with a list of revoked ones, in the database that the token was to spare. To prolong it takes a second token.
- **A record** is one reading by an index at every request. It is taken back at once. What is kept is the fingerprint of the token, so a dump of the database opens nothing.

### Where the browser keeps it: the storage of the page, or a cookie

- **The storage** works across any domains, and any script that gets into the page reads it.
- **A cookie that scripts can't read.** The front end has no code for it at all. The front end and the API have to be on one site.

### The screen of sign-in: an address, or in place of the closed screen

- **An address,** such as `/login`: the page a person was going to has to be carried along and given back.
- **In place:** the address doesn't change, and there is nothing to carry.

### How the front end is told of its server: a call at the start, or a property

- **A call,** as `configureApiClient` is: one more order of calls at the start.
- **A property of the provider:** one component needs it, and it is seen where it is used.

### A 401 to an ordinary request: end the session, or ask

- **End it.** The same status answers a wrong current password when a person changes it: a slip of the finger throws them out.
- **Ask the server who has signed in,** and end the session when the answer is "nobody". One more request, seldom.

## Decision

- **`@verstat/auth` is one package for both sides.** Its entries are `.`, what both share; `./server`, the routes, the guard and the sessions; `./schema`, the tables; `./client`, the session on a front end; `./screens`, the screens on the kit, with `./screens.css`. No entry imports what belongs to the other side, and a test holds it by the sources: the compiler can't, as both sides are installed here.
- **It answers who has come, and nothing else.** It knows of no tenant, role, permission or assistant, and has no place for one. The one flag of a user, the administrator of the platform, is about the project as a whole; the first person to register gets it, and nobody after them by a route.
- **What other parts have to do at the change of a password** they do through `onPasswordChanged`, after the other sessions are revoked. If one of them fails, the whole request does: "done" can't be said while an access opened by the old password may still be there. What a person has answered to those parts goes through sign-in unread.
- **A foreign server is a `SessionPort`:** six methods, three of them optional. What the port doesn't name the screens don't show. The names of the methods say what they do for a person, and not how the server does it.
- **The answers of its routes have the form of the contract,** `{ data, meta }`, and its client is the `ApiClient` of the project. The front end takes no Hono.
- **The session is a record in the database behind a cookie** that scripts can't read. Over HTTPS the cookie has the prefix `__Host-`: a neighboring subdomain could otherwise plant one of its own, and a person would work under a stranger's session. The term is moved in the database and in the browser together, seldom.
- **Signing in is in place of what is closed,** and a session that ended says why the person sees that screen.
- **A server that doesn't answer isn't a guest.** It is a state of its own, `unavailable`, and the server is asked again.
- **The person's own data** have a place on each side: `personalRows` for a repository, `personalPlace` for a collection.
- **The tables are the package's, and the migration is the project's.** The SQL is a pattern in the archive, `migrations/0001_identity.sql`, which a project copies into its own directory ([0070](0070-migrations-by-hand.md)); a test compares it with the tables of the code.
- **The styles of the screens are one line of the project's CSS,** `@import "@verstat/auth/screens.css"`. The file only tells Tailwind where the built screens are. A line with a path into `node_modules`, written by the project, would have to know how the package lies on the disk.
- **`zod` is a peer dependency, and the only one that isn't optional:** the schemas of a project and those of the package have to be of one copy, as in the other packages. Hono is taken in the majors 4 and 5, like `@verstat/server` takes it, and the server side is tested on both.
- **Its digest has four rules,** which the maintainer accepted on 2026-12-27: the user is taken from the session, and a person's own records are kept by it; a 401 asks, and doesn't sign out; what else a password opened is closed with it; what a project knows of a person lies in a table of its own ([0044](0044-rules-a-package-brings.md)).
- **It is first published in 0.5.0,** on the maintainer's word; until then it was private: [the first publication of a package](../releasing.md#the-first-publication-of-a-package).

### What the move changed

The names, the properties and the signatures are those the package had. Both sources were built by one compiler with the comments left out, and the declarations of the five entries came out the same but for the paths of the files; every case of the tests moved, and is counted. After that comparison these were mended, each with a test:

- **A short password at signing in is a wrong password.** The routes checked it by the schema of a registration, so one shorter than the least length got "a field is wrong", and the screen, which has no such error there, said that something went wrong. The least length is a rule of a new password alone.
- **Whatever a port throws comes to the screens as an `ApiError`.** The client of a project may let the bare error of `fetch` through ([0066](0066-data-of-a-front-end.md)), and the screen of sign-in then showed nothing at all. `SessionProvider` brings it to one form, as the hooks of an entity do.

### Put off: argon2id, and the check against leaked passwords

The maintainer put both off on 2026-12-27, until every package has moved. It can wait: how a hash was made is written inside it, so a change later breaks neither a project nor a password. What was found that day has to be checked again before the work, as it grows old.

**What to do.**

1. **argon2id, version 1.3, 19 MiB, `t=2`, `p=1`,** by the asynchronous `crypto.argon2` of Node. The hashes there are now are checked as they were, and each is made anew at the next signing in. `engines.node` rises to `>=24.7`.
2. **A new password is checked against the leaked ones,** at a registration and at a change, and not at a signing in. By Have I Been Pwned: five characters of forty of a SHA-1 go out, and the server looks for the match itself. When the service is silent, the password is taken. A project can turn it off.

**Why.**

- argon2id is the first choice of [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), and the [draft of the IETF](https://www.ietf.org/ietf-ftp/internet-drafts/draft-ietf-kitten-password-storage-13.html) of 2026-08-07 recommends it to every new system. For PBKDF2, OWASP asks for 600,000 iterations, and the package has 100,000: the number was chosen for a runtime with a tight limit of processor time, which is gone.
- By the published measurements on the same graphics cards, argon2id is guessed over a thousand times slower ([hashcat](https://gist.github.com/Chick3nman/09bac0775e6393468c2925c1e1363d5c), [Specops](https://cyberinsider.com/?p=330808), whose settings aren't named).
- No hash saves a simple password: in [a study](https://arxiv.org/html/2504.17121v2) nearly all of those were found under any algorithm. So the check goes together with it, and [NIST](https://pages.nist.gov/800-63-4/sp800-63b/authenticators) asks for one.

**What to mind.**

- **A step back.** The version before doesn't know the new hash, and answers "wrong password" to everybody who has signed in since.
- **The time of an answer.** An email that isn't there costs an empty hash, by the new algorithm, while the old hashes are checked faster: the time would tell whether there is such an email. Both ways have to take as long.
- **Memory.** Node counts up to four hashes at once in a process, 76 MiB with these settings.
- The least length stays 8, though NIST asks for 15 where a password is the only way in; and there is no secret of the server over the hashes, since its loss would lock everybody out. Both are the agent's proposal.

### Not in the package

- **A setting for a closed registration.** It was planned and dropped: a project closes the route itself, and takes `register` out of its port. The documents show how.
- **Restoring a password and confirming an email:** both need a way to send emails, which the framework doesn't have. A forgotten password is mended by hand.
- **Signing in through another service.** The table of the ways to sign in has a place for it, so it will need no migration of the data. A person is then found by the identifier that the service gives, and only after that by an email it has confirmed. An account with a password whose email nobody has confirmed has to ask for the password first: it may have been made by somebody else.
- **A limit of attempts for an account.** There is one for an address. One for an account would let a stranger lock a person out.

## Consequences

- A project without tenants, and a front end on top of a foreign server, get sign-in with no workaround.
- The package stands above the kit and the base of a server, on the fourth level, and is the first that takes both. What it takes, its entries divide.
- A project installs the libraries of its side by the procedures of the packages it stands on; the installation of `@verstat/auth` names them.
- One cookie can't serve several subdomains: the prefix excludes it.
- The first registration of a new project has to be its owner's, before the server is open to anybody.
- The code of sign-in is public with the repository, and so is the list of its known weak points, on the maintainer's word of 2026-12-27: a project has to know what it takes, and the code shows them anyway. The site of the framework still tells of the server in concepts alone ([0056](0056-framework-site.md)).
