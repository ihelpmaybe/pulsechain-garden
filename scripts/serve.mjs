/** Serve the static Garden on IPv4 loopback. Usage: node scripts/serve.mjs */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { constants, realpath } from 'node:fs';
import { lstat, open } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { promisify } from 'node:util';
import { applySort } from './apply-sort.mjs';

const canonicalPath = promisify(realpath.native);
const root = await canonicalPath(path.resolve(import.meta.dirname, '..'));
const host = '127.0.0.1';
const entries = new Map([
  ['index.html', 'text/html; charset=utf-8'],
  ['404.html', 'text/html; charset=utf-8'],
  ['look-dials-mockup.html', 'text/html; charset=utf-8'],
  ['robots.txt', 'text/plain; charset=utf-8'],
  ['sitemap.xml', 'application/xml; charset=utf-8'],
  ['og.png', 'image/png'],
  ['styles.css', 'text/css; charset=utf-8'],
  ['app.js', 'text/javascript; charset=utf-8'],
  ['content/manifest.json', 'application/json; charset=utf-8'],
  ['content/prompt-of-day.json', 'application/json; charset=utf-8'],
  ['content/links.json', 'application/json; charset=utf-8'],
  ['content/upscale-pairs.json', 'application/json; charset=utf-8'],
  ['scripts/look-dials-ui.mjs', 'text/javascript; charset=utf-8'],
  ['scripts/look-dials-engine.mjs', 'text/javascript; charset=utf-8'],
  ['scripts/look-dials-holiday-engine.mjs', 'text/javascript; charset=utf-8'],
]);
const lookDialsMod = 'text/javascript; charset=utf-8';
const imageDirs = new Set(['data', 'styles']);
const images = new Map([
  ['.webp', 'image/webp'], ['.png', 'image/png'], ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'], ['.gif', 'image/gif'], ['.avif', 'image/avif'],
  ['.svg', 'image/svg+xml'],
]);
// Recipe media only — no SVG/HTML/JSON sidecars under content/.
const contentImages = new Map([
  ['.webp', 'image/webp'], ['.png', 'image/png'], ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'], ['.gif', 'image/gif'], ['.avif', 'image/avif'],
]);
const dirTypes = new Map([
  ['js', new Map([['.js', 'text/javascript; charset=utf-8']])],
  ['styles', new Map([['.css', 'text/css; charset=utf-8'], ...images])],
  // JSON only via `entries` (manifest / potd / links) — not author.md sidecars.
  ['content', contentImages],
  ['data', images],
]);

// Inline theme boot (index) + project-page home link (404). Visit pixel from hub.
const policy = [
  "default-src 'none'",
  "script-src 'self' 'sha256-XizR6KwMhL0hnOeNFDOxC0936dOtSKw4ozH/f+s0mjY=' 'sha256-XZfdydmsqfF2ZBBsfDnZ3rJ1ZIl0W9vOwkiP9K10gJQ=' https://ihelpmaybe.github.io",
  "style-src 'self' 'unsafe-inline'", "img-src 'self' data: https://ihelpmaybe.github.io",
  "connect-src 'self' https://ihelpmaybe.github.io",
  "frame-src 'self'",
  "base-uri 'none'", "object-src 'none'", "form-action 'none'", "frame-ancestors 'none'",
].join('; ');

function publicFile(target) {
  // Inspect the original segments before any URL or filesystem normalization.
  const [raw] = target.split('?', 1);
  if (!raw.startsWith('/') || raw.includes('#')) return null;
  if (raw === '/') return { parts: ['index.html'], type: entries.get('index.html') };
  let parts;
  try {
    parts = raw.slice(1).split('/').map(decodeURIComponent);
  } catch {
    return null;
  }
  // Reject hidden entries, decoded separators, device names, alternate streams
  // and Win32's trailing-dot/space aliases, on every supported OS.
  if (parts.some(part => !part || part.startsWith('.') || /[. ]$/.test(part) ||
      /[\x00-\x1f\x7f/\\:<>"|?*]|%[0-9a-f]{2}/i.test(part) ||
      /^(?:con|prn|aux|nul|conin\$|conout\$|com[0-9¹²³]|lpt[0-9¹²³]) *(?:\.|$)/i.test(part))) return null;

  const name = parts.join('/');
  const ext = path.extname(parts.at(-1)).toLowerCase();
  // Peeled look-dials modules (barrel imports) — only this subfolder of scripts/.
  if (
    parts.length === 3 &&
    parts[0] === 'scripts' &&
    parts[1] === 'look-dials' &&
    ext === '.mjs'
  ) {
    return { parts, type: lookDialsMod };
  }
  const type = entries.get(name) ||
    (parts.length > 1 && dirTypes.get(parts[0])?.get(ext)) ||
    (imageDirs.has(parts[0]) && parts.length > 1 && images.get(ext));
  return type ? { parts, type } : null;
}

function reply(res, status, message) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(message);
}

async function serve(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('Content-Security-Policy', policy);
  res.setHeader('Cache-Control', 'no-store');

  const port = req.socket.localPort;
  const authority = req.headers.host?.toLowerCase();
  const names = [host, 'localhost'];
  if (req.headersDistinct.host?.length !== 1 ||
      !names.some(name => authority === name + ':' + port || (port === 80 && authority === name))) {
    return reply(res, 403, 'Forbidden');
  }
  if (req.method === 'POST' && req.url.split('?')[0] === '/api/sort') {
    return sortRequest(req, res);
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD, POST');
    return reply(res, 405, 'Method not allowed');
  }
  const asset = publicFile(req.url);
  if (!asset) return reply(res, 404, 'Not found');

  let handle;
  try {
    let file = root;
    let expected;
    for (const part of asset.parts) {
      file = path.join(file, part);
      expected = await lstat(file, { bigint: true });
      if (expected.isSymbolicLink()) return reply(res, 404, 'Not found');
    }
    if (!expected.isFile() || expected.nlink !== 1n) return reply(res, 404, 'Not found');

    // Compare the full canonical relative pathname, including its components.
    // This also rejects aliases into another public or private part of the tree.
    const actual = await canonicalPath(file);
    if (path.relative(root, actual) !== asset.parts.join(path.sep)) return reply(res, 404, 'Not found');

    handle = await open(file, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0));
    const stat = await handle.stat({ bigint: true });
    if (!stat.isFile() || stat.nlink !== 1n || stat.dev !== expected.dev || stat.ino !== expected.ino) {
      return reply(res, 404, 'Not found');
    }
    res.writeHead(200, { 'Content-Type': asset.type, 'Content-Length': stat.size.toString() });
    if (req.method === 'HEAD' || stat.size === 0n) return res.end();
    await pipeline(handle.createReadStream(), res);
  } catch (err) {
    if (res.headersSent || res.destroyed) return res.destroy();
    if (['ENOENT', 'ENOTDIR', 'ENAMETOOLONG', 'ELOOP', 'EACCES', 'EPERM'].includes(err.code)) {
      return reply(res, 404, 'Not found');
    }
    reply(res, 500, 'Preview unavailable');
  } finally {
    await handle?.close();
  }
}

function rebuildManifest() {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['scripts/build-manifest.mjs'], { cwd: root });
    child.on('error', reject);
    child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error('manifest failed'))));
  });
}

async function sortRequest(req, res) {
  try {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 100_000) return reply(res, 413, 'Too large');
      chunks.push(chunk);
    }
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    await applySort(root, body);
    await rebuildManifest();
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end('{"ok":true}');
  } catch (err) {
    reply(res, 400, err.message || 'Sort failed');
  }
}

const configuredPort = process.env.PORT ?? '4173';
if (!/^\d{1,5}$/.test(configuredPort) || Number(configuredPort) > 65535) {
  console.error('PORT must be an integer from 0 to 65535.');
  process.exit(1);
}
const server = createServer((req, res) => {
  serve(req, res).catch(() => res.destroy());
});
// Node routes CONNECT outside the normal request handler. Never open a tunnel.
server.on('connect', (_req, socket) => {
  socket.end('HTTP/1.1 405 Method Not Allowed\r\nAllow: GET, HEAD\r\nContent-Length: 0\r\nConnection: close\r\n\r\n');
});
server.on('error', () => {
  console.error('Unable to start the loopback preview.');
  process.exitCode = 1;
});
server.listen(Number(configuredPort), host, () => {
  console.log('Serving at http://' + host + ':' + server.address().port);
});
