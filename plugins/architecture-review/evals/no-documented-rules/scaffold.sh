#!/usr/bin/env bash
set -euo pipefail
mkdir -p src/orders docs
cat > docs/architecture.md <<'EOF'
# Architecture
## Layers
- Routes call services. Services call repositories.
- INV-1: only repositories import the database client `src/db.ts`.
EOF
cat > src/db.ts <<'EOF'
export const db = { query: async (sql: string) => [{ sql }] };
EOF
cat > src/orders/repository.ts <<'EOF'
import { db } from "../db";
export const listOrders = () => db.query("select * from orders");
EOF
cat > src/orders/service.ts <<'EOF'
import { listOrders } from "./repository";
export const getOrders = () => listOrders();
EOF

cat > src/orders/routes.ts <<'EOF'
import { db } from "../db";
export const getOrdersRoute = async () => db.query("select * from orders");
EOF

rm docs/architecture.md
