#!/usr/bin/env bash
export DECISION_PROVIDER=ollama
export OLLAMA_BASE_URL=http://127.0.0.1:11434
export OLLAMA_DECISION_MODEL=d3:4b
export OLLAMA_ALLOWED_MODELS=d3:4b

npx ng serve --port 4300
