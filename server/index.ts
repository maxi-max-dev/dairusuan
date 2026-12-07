import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BODY_LIMIT, compileHttp, healthBody } from "./compiler.ts";

const DIST_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");
const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function tryServeStatic(pathname: string, res: http.ServerResponse): boolean {
  if (!fs.existsSync(DIST_DIR)) return false;
  const rel = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const resolved = path.resolve(DIST_DIR, rel);
  const target =
    resolved.startsWith(DIST_DIR + path.sep) && fs.existsSync(resolved) && fs.statSync(resolved).isFile()
      ? resolved
      : !pathname.startsWith("/api/") && fs.existsSync(path.join(DIST_DIR, "index.html"))
        ? path.join(DIST_DIR, "index.html")
        : null;
  if (!target) return false;
  const ext = path.extname(target).toLowerCase();
  const body = fs.readFileSync(target);
  res.writeHead(200, {
    "content-type": MIME[ext] ?? "application/octet-stream",
    "content-length": body.length,
    "cache-control": ext === ".html" ? "no-cache" : "public, max-age=31536000, immutable",
  });
  res.end(body);
  return true;
}

function send(res: http.ServerResponse, status: number, body: unknown) {
  const raw = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(raw),
    "cache-control": "no-store",
  });
  res.end(raw);
}

function readLimited(req: http.IncomingMessage, limit: number): Promise<{ buffer: Buffer; overflow: boolean }> {
  const declared = Number(req.headers["content-length"] ?? 0);
  if (Number.isFinite(declared) && declared > limit) {
    req.resume();
    return Promise.resolve({ buffer: Buffer.alloc(0), overflow: true });
  }
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    let settled = false;
    const finish = (value: { buffer: Buffer; overflow: boolean }) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    req.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > limit) {
        req.destroy();
        finish({ buffer: Buffer.concat(chunks), overflow: true });
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => finish({ buffer: Buffer.concat(chunks), overflow: false }));
    req.on("error", (error) => {
      if (!settled) reject(error);
    });
  });
}

export function createServer() {
  return http.createServer((req, res) => {
    void route(req, res).catch((error: unknown) => {
      const message = error instanceof Error ? error.message : "服务内部错误";
      send(res, 500, { error: { code: "internal", message } });
    });
  });
}

async function route(req: http.IncomingMessage, res: http.ServerResponse) {
  const url = new URL(req.url ?? "/", "http://127.0.0.1");
  if (req.method === "GET" && url.pathname === "/api/health") {
    send(res, 200, healthBody());
    return;
  }
  if (req.method === "POST" && url.pathname === "/api/compile") {
    const body = await readLimited(req, BODY_LIMIT);
    const result = await compileHttp(body.buffer, body.overflow);
    send(res, result.status, result.json);
    return;
  }
  if (req.method === "GET" && tryServeStatic(url.pathname, res)) {
    return;
  }
  send(res, 404, { error: { code: "not_found", message: "没有这个接口" } });
}

const entry = process.argv[1] ? fileURLToPath(import.meta.url) === process.argv[1] : false;
if (!process.env.VITEST && entry) {
  const port = Number(process.env.PORT || 8787);
  const host = process.env.HOST || (process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1");
  createServer().listen(port, host);
}
