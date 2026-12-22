import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';

const TYPES = { '.woff2': 'font/woff2', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf' };

export function serve(root, port) {
  return new Promise((ok) => {
    const server = http.createServer(async (req, res) => {
      try {
        const raw = decodeURIComponent(req.url.split('?')[0]);
        const path = raw === '/' ? '/index.html' : raw;
        const body = await readFile(join(root, path));
        res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' });
        res.end(body);
      } catch {
        res.writeHead(404);
        res.end();
      }
    });
    server.listen(port, '127.0.0.1', () => ok(server));
  });
}
