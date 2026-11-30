import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createNeonApiMiddleware } from './src/server/api-middleware.ts';

const PORT = Number(process.env.PORT) || 3000;
const DIST_DIR = path.resolve('dist');
const INDEX_HTML = path.join(DIST_DIR, 'index.html');

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const apiMiddleware = createNeonApiMiddleware();

function setSecurityHeaders(res: http.ServerResponse): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
}

function serveStaticFile(filePath: string, res: http.ServerResponse, isImmutable = false): void {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  res.statusCode = 200;
  res.setHeader('Content-Type', contentType);
  if (isImmutable) {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  } else if (ext === '.html') {
    res.setHeader('Cache-Control', 'no-cache');
  }
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  setSecurityHeaders(res);

  const rawUrl = req.url || '/';
  const pathname = new URL(rawUrl, `http://localhost:${PORT}`).pathname;

  if (pathname.startsWith('/api/') || pathname === '/api') {
    void apiMiddleware(req, res, () => {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'Not found' }));
    });
    return;
  }

  // Prevent path traversal outside dist/
  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  const candidate = path.join(DIST_DIR, safePath);

  if (
    candidate.startsWith(DIST_DIR) &&
    fs.existsSync(candidate) &&
    fs.statSync(candidate).isFile()
  ) {
    serveStaticFile(candidate, res, pathname.startsWith('/assets/'));
    return;
  }

  // SPA fallback to dist/index.html
  if (fs.existsSync(INDEX_HTML)) {
    serveStaticFile(INDEX_HTML, res);
    return;
  }

  res.statusCode = 404;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('Build output not found. Run npm run build first.');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Collage production server listening on http://0.0.0.0:${PORT}`);
});
