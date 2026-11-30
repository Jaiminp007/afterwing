// tiny static server for local preview of the 3D viewer: node site3d/serve.mjs [port]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), port = +(process.argv[2] ?? 8788);
const types = { '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript', '.js': 'text/javascript', '.svg': 'image/svg+xml' };
http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/' || p === '/microverse3d') p = '/microverse3d.html';
  const f = path.join(here, path.normalize(p)); if (!f.startsWith(here) || !fs.existsSync(f)) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); res.end(fs.readFileSync(f)); }).listen(port, '0.0.0.0', () => console.log('3d viewer on :' + port));
