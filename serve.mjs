#!/usr/bin/env node
/* Zero-dependency local server:  node tools/serve.mjs  → http://localhost:5173
   Also emulates the two Netlify functions (/api/time and /api/login). */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(import.meta.url), "..", "..");
const port = Number(process.env.PORT || 5173);
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".m4a": "audio/mp4", ".json": "application/json", ".woff2": "font/woff2", ".md": "text/plain; charset=utf-8" };

createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname === "/api/time") {
    res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
    return res.end(JSON.stringify({ now: Date.now() }));
  }
  if (url.pathname === "/api/login" && req.method === "POST") {
    const { handler } = await import("../netlify/functions/login.mjs");
    let body = ""; for await (const c of req) body += c;
    const r = await handler({ httpMethod: "POST", body });
    res.writeHead(r.statusCode, r.headers); return res.end(r.body);
  }
  let p = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, "");
  if (p.endsWith("/")) p += "index.html";
  const file = join(root, p);
  if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
  try {
    const s = await stat(file);
    if (!s.isFile()) throw 0;
    res.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream", "cache-control": "no-cache" });
    res.end(req.method === "HEAD" ? undefined : await readFile(file));
  } catch { res.writeHead(404, { "content-type": "text/plain" }); res.end("Not found"); }
}).listen(port, () => console.log(`🎄  The Christmas Advent Experience → http://localhost:${port}`));
