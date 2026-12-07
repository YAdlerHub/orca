#!/usr/bin/env bash
set -euo pipefail

pnpm run build:packages
node config/scripts/cli-build/build-cli.mjs
pnpm run prepare:cli-output
node config/scripts/development/launch/run-electron-vite-targets-in-parallel.mjs
node config/scripts/build/mobile-web-app/build-mobile-web-app-bundle.mjs
pnpm run build:web-from-renderer
