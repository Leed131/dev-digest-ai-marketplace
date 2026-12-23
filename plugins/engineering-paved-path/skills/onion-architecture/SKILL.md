---
name: onion-architecture
description: Layering rules for TypeScript backends (Fastify, Drizzle, Zod) - domain, application, infrastructure, presentation - with dependencies pointing inward. Use when adding or moving a route, service, repository or adapter, wiring dependencies, or deciding which layer owns a piece of code. Not for framework or query syntax.
---

# Onion architecture

**Dependencies point inward. The domain knows nothing about the outside world.**

The target repository decides. If it documents its own layers, names or exceptions, follow those and use
this skill only for what they leave open.

## Layers

| Layer | Owns | Typical file | Must not know |
|---|---|---|---|
| Domain | Entities, value types, invariants, domain errors | `domain/*.ts`, shared contracts | Any framework, ORM, SDK or transport |
| Application | Use cases: order of steps, preconditions | `service.ts` | HTTP, SQL, concrete adapters |
| Infrastructure | Database, network, files, external SDKs | `repository.ts`, `adapters/*` | Use cases, HTTP |
| Presentation | Transport: validate, call one use case, reply | `routes.ts` | SQL, adapters, business rules |

The composition root (often `container.ts` or `app.ts`) is the only place that knows every layer.

## Where does this code go?

```text
Is it true regardless of framework and storage?            → domain
Does it combine steps to serve one user intent?            → application
Does it talk to a database, network, file system, process? → infrastructure
Does it translate a request or a reply?                    → presentation
Does it create concrete classes and connect them?          → composition root
```

## Who may import whom?

| File in | May import |
|---|---|
| Domain | Domain only |
| Application | Domain, and interfaces of the things it needs |
| Infrastructure | Domain, ORM, SDKs |
| Presentation | Its own use cases, transport schemas |
| Composition root | Everything |

## Rules

1. **Inward only.** A service never imports a route; a domain file never imports a framework, not even as a type.
2. **One composition root.** `new ConcreteAdapter()` appears there and in tests, nowhere else.
3. **Persistence types stay in the repository.** Map rows to domain types before returning them.
4. **Thin routes.** Validate, call one use case, reply. A branch on business data belongs in the service.
5. **Modules meet at the application layer.** Do not reach into another module's repository.
6. **Each layer validates what it owns.** Do not repeat a check in two layers.

## Read more when you need it

| Read | When |
|---|---|
| [references/layers.md](references/layers.md) | You write or review a module and want examples per layer |
| [references/wiring-and-validation.md](references/wiring-and-validation.md) | You add an adapter, a test double, a transaction or a validation rule |
