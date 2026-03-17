#!/usr/bin/env bash
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "► Stopping fx-bot PM2 apps…"
cd "$ROOT" && pm2 stop ecosystem.config.js
echo "✓ fx-bot stopped."
