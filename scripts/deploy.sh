#!/usr/bin/env bash
# Tests, builds and uploads dist/ to the web root. A failing test stops the deploy.
# Usage: npm run deploy            (host alias "vps" from ~/.ssh/config)
#        DEPLOY_TARGET=user@host:/path/ npm run deploy
set -euo pipefail

target="${DEPLOY_TARGET:-vps:/var/www/versalo/}"

npm test
npx astro build            # production build, picks up PUBLIC_GA_ID from .env
rsync -az --delete dist/ "$target"
echo "Deployed to $target"
