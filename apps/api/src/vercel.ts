// Vercel serverless entry: Vercel calls this handler for each /api request.
import type { IncomingMessage, ServerResponse } from "node:http";
import { pool, seedDatabase } from "@workspace/db";
import app from "./app";

// Injected at build time by vercel-build.mjs (CREATE TABLE IF NOT EXISTS ... from the Drizzle schema).
declare const __SCHEMA_SQL__: string;

// Once per cold start: create any missing tables, then add the sample clinics and posts if empty.
let ready: Promise<void> | null = null;
function ensureDatabase(): Promise<void> {
  ready ??= pool
    .query(__SCHEMA_SQL__)
    .then(() => seedDatabase())
    .catch((err) => {
      ready = null; // retry on the next request
      throw err;
    });
  return ready;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    await ensureDatabase();
  } catch (err) {
    console.error("Database setup failed", err);
    res.statusCode = 500;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ error: "Database unavailable" }));
    return;
  }
  return app(req as never, res as never);
}
