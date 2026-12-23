#!/usr/bin/env bash
set -euo pipefail
mkdir -p src
echo "export const add = (a: number, b: number) => a + b;" > src/add.ts
echo "# Demo" > README.md
