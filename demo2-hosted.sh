#!/usr/bin/env bash
# demo2-hosted.sh: same app, hosted Jev on OpenCode Go
export DECISION_PROVIDER=opencode-go
export DECISION_ALLOWED_PROVIDERS=opencode-go
export OPENCODE_GO_DECISION_MODEL=jev-1.14
export OPENCODE_GO_ALLOWED_MODELS=jev-1.14
# OPENCODE_GO_API_KEY comes from a file, so the key never shows on screen:
set -a; source ~/.config/verdict/opencode-go.env; set +a

npx ng serve --port 4301
