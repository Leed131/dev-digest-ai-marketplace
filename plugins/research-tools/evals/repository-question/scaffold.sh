#!/usr/bin/env bash
set -euo pipefail
mkdir -p src/auth
cat > src/auth/session.ts <<'EOF'
import { randomUUID } from "node:crypto";

const LIFETIME_MS = 45 * 60 * 1000;

export const createSession = (now: number) => ({ id: randomUUID(), expiresAt: now + LIFETIME_MS });
EOF
echo "# Demo" > README.md
