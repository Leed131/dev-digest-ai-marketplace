# Layers by example

The example is a small order module. File names are illustrations; use the names of your repository.

## Domain

```ts
// domain/order.ts: no imports from frameworks, ORMs or validation libraries
export interface Order {
  id: string;
  customerId: string;
  totalCents: number;
}

export class OrderRejected extends Error {}

export function assertPayable(order: Order): void {
  if (order.totalCents <= 0) throw new OrderRejected('total must be positive');
}
```

An `import type` from a framework is still a dependency: the domain cannot be understood without it.

## Application

```ts
// service.ts
export interface OrderStore {
  findById(customerId: string, id: string): Promise<Order | null>;
  markPaid(id: string): Promise<Order>;
}

export class OrderService {
  constructor(private readonly orders: OrderStore, private readonly payments: PaymentGateway) {}

  async pay(customerId: string, id: string): Promise<Order> {
    const order = await this.orders.findById(customerId, id);
    if (!order) throw new NotFound('order');
    assertPayable(order);
    await this.payments.charge(order.customerId, order.totalCents);
    return this.orders.markPaid(order.id);
  }
}
```

Violations: a query builder in a service, `new StripeGateway()`, a `request` or `reply` parameter, a
returned database row.

## Infrastructure

```ts
// repository.ts
type OrderRow = typeof orders.$inferSelect; // private to this file

export class PgOrderStore implements OrderStore {
  constructor(private readonly db: Db) {}

  async findById(customerId: string, id: string) {
    const [row] = await this.db
      .select()
      .from(orders)
      .where(and(eq(orders.id, id), eq(orders.customerId, customerId)));
    return row ? toDomain(row) : null;
  }
}

const toDomain = (row: OrderRow): Order => ({
  id: row.id,
  customerId: row.customerId,
  totalCents: row.totalCents,
});
```

Filter every query by the owner of the data (customer, tenant, workspace). A lookup by id alone is a data
leak between owners.

## Presentation

```ts
// routes.ts
app.post('/orders/:id/pay', { schema: { params: OrderParams, response: { 200: OrderReply } } }, async (request) =>
  service.pay(request.user.id, request.params.id),
);
```

Let errors reach one error handler that maps them to status codes. A `try/catch` per route drifts apart.

## Common review findings

| Code | Problem | Better |
|---|---|---|
| `import type { FastifyReply }` in a domain file | Domain depends on transport | Return a value; let the route reply |
| `private repo = new PgOrderStore()` in a service | Hidden wiring, not testable | Take the store in the constructor |
| Route imports a repository | Skips the use case | Call the service |
| Service imports a table definition | Storage leaks inward | Add a repository method |
| `modules/a` imports `modules/b/repository` | Hidden coupling | Use the service of `b` |
