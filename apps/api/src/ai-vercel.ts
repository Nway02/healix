// Vercel function for Healix's own AI. Separate from the main API because the model file is large.
//   POST /api/ai/triage  { text }        -> { emergency, topics, sure }
//   POST /api/ai/phrases { text, side }  -> { matches: [{ en, close }] }
// Messages are about health, so they are never logged or stored.
import type { IncomingMessage, ServerResponse } from "node:http";
import path from "node:path";
import { loadEngine } from "./triage/engine";

const MAX_CHARS = 400;
let engine: ReturnType<typeof loadEngine> | null = null;
const getEngine = () => (engine ??= loadEngine(path.join(__dirname, "model")).catch((err) => { engine = null; throw err; }));

async function readJson(req: IncomingMessage) {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 8000) throw new SyntaxError("too large");
  }
  return JSON.parse(body) as { text?: unknown; side?: unknown };
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const send = (status: number, data: unknown) => {
    res.statusCode = status;
    res.setHeader("content-type", "application/json");
    res.setHeader("cache-control", "no-store");
    res.end(JSON.stringify(data));
  };
  const route = (req.url ?? "").split("?")[0].replace(/\/$/, "");
  try {
    // Opening the chat calls this so the model is ready by the time the user presses Send
    if (req.method === "GET" && route === "/api/ai/ready") {
      await getEngine();
      return send(200, { ready: true });
    }
    if (req.method !== "POST") return send(405, { error: "Use POST" });
    const body = await readJson(req);
    const text = typeof body.text === "string" ? body.text.trim().slice(0, MAX_CHARS) : "";
    if (!text) return send(400, { error: "text is required" });
    const ai = await getEngine();
    if (route === "/api/ai/triage") return send(200, await ai.triage(text));
    if (route === "/api/ai/phrases") return send(200, { matches: await ai.phrases(text, body.side === "staff" ? "staff" : "you") });
    return send(404, { error: "Not found" });
  } catch (err) {
    if (err instanceof SyntaxError) return send(400, { error: "Invalid request" });
    console.error("AI request failed:", err instanceof Error ? err.message : "unknown");
    return send(500, { error: "AI unavailable" });
  }
}
