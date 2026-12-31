// Local preview of dist/: node web/serve.mjs [port]
// BASE_PATH=/unbackdrop/ imitates a project page served from a sub-folder.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
const dist = path.resolve(import.meta.dirname, '../dist');
const base = process.env.BASE_PATH || '/';
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.xml': 'application/xml', '.txt': 'text/plain' };
createServer(async (req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const missing = async () => res.writeHead(404, { 'content-type': types['.html'] }).end(await readFile(path.join(dist, '404.html')).catch(() => 'not found'));
  if (!pathname.startsWith(base)) return missing();
  let file = path.join(dist, pathname.slice(base.length));
  if (!file.startsWith(dist)) return res.writeHead(403).end();
  if (pathname.endsWith('/')) file = path.join(file, 'index.html');
  try {
    const body = await readFile(file);
    const isolate = process.env.ISOLATE ? { 'cross-origin-opener-policy': 'same-origin', 'cross-origin-embedder-policy': 'require-corp' } : {};
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream', ...isolate }).end(body);
  } catch { return missing(); }
}).listen(Number(process.argv[2]) || 4173, '127.0.0.1');
