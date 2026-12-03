# Triage

A support ticket triage demo. The user writes a support ticket, and a local decision
model answers three questions about it. The page shows one card for each question,
with the answer and the probabilities.

This app is a rehearsal demo for the [Verdict Kit
SDK](https://github.com/theoklitosBam7/tb-verdict-kit), which is published on npm as
[`@theoklitosbam7/verdict-kit`](https://www.npmjs.com/package/@theoklitosbam7/verdict-kit).
It is a standalone Angular 22 app with server-side rendering and a small Express API.

## How it works

1. The form sends `{ "ticket": "..." }` to `POST /api/triage`.
2. `src/server.ts` rejects empty text with 400 and calls `triageTicket`.
3. `src/triage.ts` creates the SDK engine once with `createDecisionEngine()`, then
   calls `decide` with the ticket text as `state`.
4. The model answers three questions:
   - `team` is a choice between bug, billing, account, and feature.
   - `urgency` is a score from 0 to 3: Low, Medium, High, Critical.
   - `upset` is a yes or no question that returns a probability.
5. The server returns `provider`, `model`, `answers`, and `durationMs`. The page
   renders the three cards.

The response has this shape:

```json
{
  "provider": "ollama",
  "model": "d3:4b",
  "answers": {
    "team": { "type": "choice", "choice": "bug", "probabilities": { "bug": 0.94 } },
    "urgency": { "type": "score", "score": 2.2, "legend": { "0": "Low: ..." } },
    "upset": { "type": "noul", "noul": 0.87 }
  },
  "durationMs": 1300
}
```

The example is shortened. The SDK checks the answer shape and the probability sums,
so a malformed model reply becomes an error. The server reports a failed decision as
502 with the SDK error code, for example `transport` when the Ollama server does
not answer.

## Requirements

- Node.js 24.15.0 or later on the 24 line, or 26 or later. Angular 22 also accepts
  22.22.3 or later on the 22 line, but the SDK needs Node.js 24 or later.
- pnpm 12.23.0. The `packageManager` field in `package.json` pins it.
- An Ollama server with a decision model installed.

## Run the demo

`demo2.sh` sets the environment and starts the dev server on port 4300:

```bash
./demo2.sh
```

Open <http://localhost:4300>.

The script sets these variables:

```bash
DECISION_PROVIDER=ollama
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_DECISION_MODEL=d3:4b
OLLAMA_ALLOWED_MODELS=d3:4b
```

The default model must also appear in `OLLAMA_ALLOWED_MODELS`. Change both lines to
use another model. The server reads `process.env` directly and does not load a
`.env` file. Restart the script after you change a variable. The engine reads the
settings once, on the first request.

### Hosted model

`demo2-hosted.sh` runs the same app on port 4301 against Jev on OpenCode Go:

```bash
./demo2-hosted.sh
```

The script sets the `opencode-go` provider and the `jev-1.14` model. It then loads
`OPENCODE_GO_API_KEY` from `~/.config/verdict/opencode-go.env`, so the key does not
appear on screen. That file must define the key. Keep the file outside version
control and readable only by you.

## Build and serve

```bash
pnpm build
node dist/triage/server/server.mjs
```

The server listens on `PORT` when it is set, and on 4000 otherwise. The build allows
the hosts `localhost` and `127.0.0.1`. Add your own host to `security.allowedHosts`
in `angular.json` before you deploy. The build prerenders `/`, so the first response
is static HTML. The page then hydrates in the browser. The decision model runs only
after a click, never during the prerender.

## Test

```bash
pnpm exec ng test --watch=false
```

This runs the Vitest suite once. `pnpm test` runs the same suite through the package
script with its default watch behavior.

## Project layout

| Path                           | Purpose                                                                                        |
| ------------------------------ | ---------------------------------------------------------------------------------------------- |
| `src/app/app.ts`               | The component. It posts the ticket and holds the signals.                                      |
| `src/app/app.html`             | The page template with the form and the three result cards.                                    |
| `src/triage.ts`                | Server only. Defines the questions and calls the SDK engine.                                   |
| `src/server.ts`                | The Express server, the `/api/triage` route, and SSR.                                          |
| `src/app/app.routes.server.ts` | Prerenders every route at build time.                                                          |
| `angular.json`                 | The build. It lists the SDK as an external dependency so the build does not bundle it.        |

## Dependency on the SDK

`package.json` installs
[`@theoklitosbam7/verdict-kit`](https://www.npmjs.com/package/@theoklitosbam7/verdict-kit)
0.1.0 from npm:

```bash
pnpm add @theoklitosbam7/verdict-kit
```

`angular.json` lists the package in `externalDependencies`. Without it, the build
bundles the SDK into the server, and the SDK then cannot find its bundled template
files.

`pnpm-workspace.yaml` excludes `@theoklitosbam7/verdict-kit@0.1.0` from pnpm's
minimum release age, because pnpm installed it on its release day. Remove the entry
once the release is older than that age.
