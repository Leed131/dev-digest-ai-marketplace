# Wiring, tests and validation

## Composition root

Create concrete classes in one place and pass them in:

```ts
export function buildServices(config: Config, db: Db, overrides: Partial<Adapters> = {}) {
  const payments = overrides.payments ?? new StripeGateway(config.stripeKey);
  return { orders: new OrderService(new PgOrderStore(db), payments) };
}
```

- Create cheap things eagerly. Create something expensive or optional on first use.
- Only the root reads configuration and secrets.

## Test doubles

Pass a fake through the same constructor or `overrides`. Module mocking (`vi.mock('./gateway')`) ties the
test to a file path and usually means that a dependency is created in the wrong place.

## Adding an external service

1. Describe what the use case needs as an interface next to the use case.
2. Implement it in an adapter. Timeouts, retries and SDK types stay there.
3. Create it in the composition root and add an override for tests.

## Transactions

The repository owns the transaction. If a use case must write two aggregates atomically, offer one
repository method, or a unit of work that hands transaction-bound repositories to the use case. Do not
pass the ORM's transaction object through the service.

## Validation

| Question | Layer | Tool |
|---|---|---|
| Is the request shaped correctly? | Presentation | Schema on the route |
| May this happen now? Does the record exist? | Application | Guard that throws an application error |
| Can this value ever be valid? | Domain | Plain guard clause |
| Is the stored data consistent? | Database | `NOT NULL`, `UNIQUE`, `CHECK`, foreign keys |

Database constraints are the safety net, not the message to the user.

## Sources

- [Implementing the onion architecture in Node.js with TypeScript](https://dev.to/remojansen/implementing-the-onion-architecture-in-nodejs-with-typescript-and-inversifyjs-10ad)
- [Ports and adapters in TypeScript](https://blog.alexrusin.com/future-proof-your-code-a-guide-to-ports-adapters-hexagonal-architecture/)
- [Where to put validation in clean architecture](https://ikenox.info/blog/where-to-put-validation-in-clean-architecture/)
- [Dependency injection in Node.js and TypeScript](https://thetshaped.dev/p/dependency-injection-in-nodejs-and-typescript-dependency-inversion-part-no-body-teaches-you)
