import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from "@angular/ssr/node";
import express from "express";
import { join } from "node:path";
import { triageTicket } from "./triage";

const browserDistFolder = join(import.meta.dirname, "../browser");

const app = express();
const angularApp = new AngularNodeAppEngine();

app.post("/api/triage", express.json(), async (req, res) => {
  const ticket = typeof req.body?.ticket === "string" ? req.body.ticket.trim() : "";
  if (!ticket) {
    res.status(400).json({ error: "Write a ticket first." });
    return;
  }
  try {
    const startedAt = Date.now();
    const result = await triageTicket(ticket);
    res.json({ ...result, durationMs: Date.now() - startedAt });
  } catch (error) {
    const code = error instanceof Error && "code" in error ? String(error.code) : "internal";
    console.error(`Triage failed: ${code}`);
    res.status(502).json({ error: `The decision model failed (${code}).` });
  }
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: "1y",
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env["pm_id"]) {
  const port = process.env["PORT"] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
