---
type: decision
description: Whose the records of a table are is said by the project, through a socket of two functions, RowsOf — which records an owner sees, and what is written into a new one — and not chosen from a list of the framework; the condition goes into every query, a repository doesn't compile without an owner, and records of nobody are named so, by sharedRows. Read before changing RowsOf or the base repository, or before giving the framework a kind of owner.
status: accepted
date: 2026-12-25
related: [docs/decisions/0031-code-in-layers.md, docs/decisions/0066-data-of-a-front-end.md, docs/decisions/0067-base-of-a-server.md, packages/server/docs/owner.md]
---

# 0068. The owner of the records is a socket, and not a choice from a list

## Context

The base repository keeps every query within the records of one owner. While all the products of the framework had tenants, the owner was a tenant, and its column was written into the base. A project without tenants ([0031](0031-code-in-layers.md)) has records of a person, or of nobody, and a project may have an owner that nobody has thought of yet.

## Options

### A list of the kinds of an owner

- A project chooses by one word: `tenant`, `user`, `nobody`.
- A new kind needs a release of the framework, and the base has to know what a tenant is. One that sees several sets of records at once fits no word of the list.

### A column and a value

- Simple: the repository adds `column = value`.
- An owner with several values, or with a condition over two columns, doesn't fit.

### Two functions of the project

- `visible` gives a condition, and `stamp` the columns of a new record. Whatever a project can say in SQL fits.
- Some lines of code for each kind of owner.

### An owner left out: everything is seen, or it doesn't compile

- Everything is seen: a repository without an owner is shorter to write, and one that forgot it is open to all.
- It doesn't compile: records of nobody have to be named, by one word.

## Decision

- **`RowsOf<TOwner>` is the socket:** `visible(owner)` gives the condition, and `stamp(owner)` the columns of the owner for a new record. The package has no list of owners. An owner that comes with a package, such as a tenant, comes with the package of tenants.
- **The condition is in every query of the base,** a change and a deletion included, and not only in the readings. A service does look for a record before it changes it; but then the protection would stand on the order of its calls.
- **The columns of the owner win over the data,** so nobody creates a record in another's name by a field in the body.
- **The owner is a required argument** of the repository and of every call, with a type of its own, so one kind can't be given in place of another.
- **`sharedRows` names the records of nobody.** An owner forgotten stays an error of the build.

It is the same thought as `PlaceOf` in the data of a front end ([0066](0066-data-of-a-front-end.md)): the framework knows that data have an owner, and never who it is.

## Consequences

- A new kind of owner is some lines in the project, and the base doesn't change.
- The base answers for the records of the table alone. Whether the owner may be named in a request at all, and whether a record that a new one refers to belongs to the same owner, the project checks: the documents say so.
- A query that a project writes by hand has to put the owner in by itself.
