import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { copyFile, link, mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { createInterface } from 'node:readline';

const fixtures = [
  ['index.html', 'text/html; charset=utf-8'],
  ['404.html', 'text/html; charset=utf-8'],
  ['app.js', 'text/javascript; charset=utf-8'],
  ['styles.css', 'text/css; charset=utf-8'],
  ['content/manifest.json', 'application/json; charset=utf-8'],
  ['content/links.json', 'application/json; charset=utf-8'],
  ['content/prompt-of-day.json', 'application/json; charset=utf-8'],
  ['content/upscale-pairs.json', 'application/json; charset=utf-8'],
  ['content/post/fin-01.gif', 'image/gif'],
  ['content/post/thumbs/card.webp', 'image/webp'],
  ['content/post/img-ref/thumbs/ref-01.jpg', 'image/jpeg'],
  ['data/nested/space & café.JPEG', 'image/jpeg'],
  ['data/loose.png', 'image/png'],
  ['styles/mood/fin-01.avif', 'image/avif'],
];
const blocked = [
  '.git/config', '.env', '.github/workflows/pages.yml', 'README.md', 'package.json',
  'package-lock.json', 'scripts/private.js', 'node_modules/package/picture.webp',
  'docs/internal/review.md', 'content/post/author.md',
  'content/post/media.json', 'content/post/inline.svg', 'content/post/page.html',
  'content/post/script.js', 'content/post/movie.mp4', 'data/.draft/secret.png',
  'styles/.preview.jpg', 'private/same-name.webp',
];
const tmp = await mkdtemp(path.join(os.tmpdir(), 'garden-preview-test-'));
const root = path.join(tmp, 'site');
const sibling = path.join(tmp, 'site-neighbor');
let child, exited, port;

async function put(file, body) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, body);
}

function request(target, options = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port, path: target, agent: false, ...options }, res => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('error', reject);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
    });
    req.setTimeout(5000, () => req.destroy(new Error('Response timed out')));
    req.on('error', reject);
    req.end();
  });
}

before(async () => {
  for (const [file] of fixtures) await put(path.join(root, file), file);
  for (const file of blocked) await put(path.join(root, file), 'private fixture');
  await put(path.join(root, 'data', 'pixel.gif'), Buffer.from('R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==', 'base64'));
  await put(path.join(root, 'data', 'empty.png'), Buffer.alloc(0));
  await put(path.join(sibling, 'outside.png'), 'sibling fixture');
  await mkdir(path.join(root, 'data', 'directory.png'));
  await mkdir(path.join(root, 'scripts'), { recursive: true });
  await copyFile(new URL('../scripts/serve.mjs', import.meta.url), path.join(root, 'scripts', 'serve.mjs'));
  await copyFile(new URL('../scripts/apply-sort.mjs', import.meta.url), path.join(root, 'scripts', 'apply-sort.mjs'));
  child = spawn(process.execPath, [path.join(root, 'scripts', 'serve.mjs')], {
    cwd: tmp, env: { ...process.env, PORT: '0' }, stdio: ['ignore', 'pipe', 'inherit'], windowsHide: true,
  });
  exited = once(child, 'exit');
  const lines = createInterface({ input: child.stdout });
  try {
    const [message] = await Promise.race([once(lines, 'line'), exited]);
    const address = /^Serving at http:\/\/127\.0\.0\.1:(\d+)$/.exec(message);
    assert.ok(address, 'CLI must report the IPv4 loopback address and actual port');
    port = Number(address[1]);
  } finally {
    lines.close();
  }
}, { timeout: 10000 });

after(async () => {
  if (child && child.exitCode === null && child.signalCode === null) child.kill();
  if (exited) await exited;
  await rm(tmp, { recursive: true, force: true });
});

test('CLI serves the homepage and public site files with exact MIME and byte lengths', async () => {
  const home = await request('/?preview=1');
  assert.equal(home.status, 200);
  assert.equal(home.body.toString(), 'index.html');
  for (const [file, type] of fixtures) {
    const target = '/' + file.split('/').map(encodeURIComponent).join('/') + '?v=2';
    const get = await request(target);
    assert.equal(get.status, 200, file);
    assert.equal(get.headers['content-type'], type, file);
    assert.equal(get.body.toString(), file);
    assert.equal(Number(get.headers['content-length']), Buffer.byteLength(file));
    const head = await request(target, { method: 'HEAD' });
    assert.equal(head.status, 200, file);
    assert.equal(head.headers['content-type'], type);
    assert.equal(head.headers['content-length'], get.headers['content-length']);
    assert.equal(head.body.length, 0);
  }
});

test('private files, source metadata, unknown types, directories and missing paths return 404', async () => {
  for (const file of [...blocked, 'data', 'content/post/', 'data/directory.png', 'data/missing.gif']) {
    const res = await request('/' + file);
    assert.equal(res.status, 404, file);
    assert.equal(res.body.toString(), 'Not found');
  }
  const head = await request('/.env', { method: 'HEAD' });
  assert.equal(head.status, 404);
  assert.equal(head.body.length, 0);
});

test('streams binary files byte-for-byte and completes zero-length responses', async () => {
  const gif = await request('/data/pixel.gif');
  assert.equal(gif.headers['content-type'], 'image/gif');
  assert.equal(gif.body.toString('base64'), 'R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==');
  const empty = await request('/data/empty.png');
  assert.equal(empty.status, 200);
  assert.equal(empty.headers['content-length'], '0');
  assert.equal(empty.body.length, 0);
});

test('invalid and occupied ports fail at startup with a bounded diagnostic', async () => {
  const script = path.join(root, 'scripts', 'serve.mjs');
  for (const [value, message] of [['preview', 'PORT must be an integer from 0 to 65535.'],
                                   [String(port), 'Unable to start the loopback preview.']]) {
    const proc = spawn(process.execPath, [script], {
      env: { ...process.env, PORT: value }, stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true,
    });
    let diagnostic = '';
    proc.stderr.setEncoding('utf8').on('data', data => { diagnostic += data; });
    const [status] = await once(proc, 'close');
    assert.equal(status, 1);
    assert.equal(diagnostic.trim(), message);
  }
});

test('rejects ambiguous paths before normalization', async () => {
  for (const target of [
    '/%2egit/config', '/x/../index.html', '/content/post/%2e%2e/%2e%2e/index.html',
    '/../site-neighbor/outside.png', '/data/..%2f..%2fsite-neighbor/outside.png',
    '/data/..\\..\\site-neighbor\\outside.png', '/data/%5c../outside.png',
    '//localhost/index.html', 'http://localhost/index.html', '/%zz', '/%c0%af',
    '/data/%00.png', '/data/loose.png:stream.png', '/data/CON.jpg',
    '/data/loose.png.', '/data//loose.png', '/data/%252e%252e/outside.png',
  ]) {
    const res = await request(target);
    assert.equal(res.status, 404, target);
    assert.equal(res.body.toString(), 'Not found');
  }
});

test('accepts the two local authorities only at the listening port', async () => {
  for (const host of ['localhost:' + port, 'LOCALHOST:' + port, '127.0.0.1:' + port]) {
    assert.equal((await request('/', { headers: { Host: host } })).status, 200);
  }
  for (const host of ['preview.invalid:' + port, 'localhost', 'localhost:0', '127.0.0.1.example:' + port]) {
    const res = await request('/', { headers: { Host: host } });
    assert.equal(res.status, 403, host);
    assert.equal(res.body.toString(), 'Forbidden');
  }
});

test('declines write methods and advertises GET, HEAD, and local POST sort', async () => {
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'TRACE']) {
    const res = await request('/index.html', { method });
    assert.equal(res.status, 405, method);
    assert.equal(res.headers.allow, 'GET, HEAD, POST');
  }
  assert.equal((await request('/index.html')).body.toString(), 'index.html');
});

function rawRequest(lines) {
  return new Promise((resolve, reject) => {
    const socket = net.connect(port, '127.0.0.1', () => socket.write(lines.join('\r\n') + '\r\n\r\n'));
    let response = '';
    socket.setEncoding('utf8').on('data', data => { response += data; });
    socket.setTimeout(5000, () => socket.destroy(new Error('Socket timed out')));
    socket.on('error', reject);
    socket.on('end', () => resolve(response));
  });
}

test('declines CONNECT and ambiguous or missing HTTP authorities', async () => {
  const host = 'Host: localhost:' + port;
  assert.match(await rawRequest(['CONNECT localhost:80 HTTP/1.1', host]), /^HTTP\/1.1 405 /);
  for (const headers of [[], [host, host]]) {
    assert.match(await rawRequest(['GET / HTTP/1.1', ...headers, 'Connection: close']), /^HTTP\/1.1 (400|403) /);
  }
});

test('restricts browser resource use on successful and denied responses', async () => {
  for (const target of ['/', '/data/loose.png', '/README.md']) {
    const { headers } = await request(target);
    assert.equal(headers['x-content-type-options'], 'nosniff');
    assert.equal(headers['cross-origin-resource-policy'], 'same-origin');
    assert.equal(headers['referrer-policy'], 'no-referrer');
    assert.equal(headers['cache-control'], 'no-store');
    assert.match(headers['content-security-policy'], /connect-src 'self'/);
    assert.match(headers['content-security-policy'], /frame-ancestors 'none'/);
    assert.equal(headers['access-control-allow-origin'], undefined);
  }
});

// Use a junction on Windows. This exercises a real directory reparse point
// even on machines without the privilege needed to create file symlinks.
test('rejects directory links to both a sibling and private in-tree content', async () => {
  for (const [name, target, leaf] of [
    ['sibling', sibling, 'outside.png'],
    ['private', path.join(root, 'private'), 'same-name.webp'],
  ]) {
    await symlink(target, path.join(root, 'data', name), process.platform === 'win32' ? 'junction' : 'dir');
    const res = await request('/data/' + name + '/' + leaf);
    assert.equal(res.status, 404);
    assert.equal(res.body.toString(), 'Not found');
  }
});

test('rejects an individual file symlink', async t => {
  try {
    await symlink(path.join(sibling, 'outside.png'), path.join(root, 'data', 'link.png'), 'file');
  } catch (err) {
    if (process.platform === 'win32' && err.code === 'EPERM') return t.skip('Windows denied file-symlink creation');
    throw err;
  }
  assert.equal((await request('/data/link.png')).status, 404);
});

test('rejects a hard-linked file', async () => {
  await link(path.join(sibling, 'outside.png'), path.join(root, 'data', 'hard.png'));
  assert.equal((await request('/data/hard.png')).status, 404);
});
