#!/usr/bin/env bash
# Lance le site React (macOS / Linux). Le backend doit tourner sur http://127.0.0.1:8000
set -e
cd "$(dirname "$0")"
command -v npm >/dev/null || { echo "Node.js 18+ est requis : https://nodejs.org/"; exit 1; }
[ -d node_modules ] || npm install --no-audit --no-fund
[ -f .env.local ] || cp .env.example .env.local
npm run dev
