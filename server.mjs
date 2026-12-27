import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(fileURLToPath(import.meta.url));
const files = new Map([['/', ['index.html', 'text/html']], ['/app.mjs', ['app.mjs', 'text/javascript']], ['/core.mjs', ['core.mjs', 'text/javascript']], ['/style.css', ['style.css', 'text/css']]]);
export function createServer() {
  return http.createServer(async (req, res) => {
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end('Method not allowed'); return; }
    const item = files.get(req.url);
    if (!item) { res.writeHead(404); res.end('Not found'); return; }
    try { const body = await readFile(path.join(root, item[0])); res.writeHead(200, { 'Content-Type': `${item[1]}; charset=utf-8` }); res.end(req.method === 'HEAD' ? undefined : body); }
    catch { res.writeHead(500); res.end('Unable to load application'); }
  });
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createServer();
  server.on('error', err => { console.error(`Cannot start: ${err.message}`); process.exitCode = 1; });
  server.listen(8765, '127.0.0.1', () => console.log('Baiyun Translation Prototype: http://127.0.0.1:8765\nLocal only. No AI API requests or billing. Stop with Ctrl+C.'));
}
