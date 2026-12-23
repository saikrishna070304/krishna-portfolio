import {createServer} from 'node:http';
import {readFileSync, readdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {extname} from 'node:path';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.bin': 'application/octet-stream',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
};
const files = new Map();
const base = new URL('./dist/', import.meta.url);
for (const folder of ['', 'assets/', 'frames/', 'motion/', 'evidence/']) {
  for (const name of readdirSync(new URL(folder, base))) {
    const type = types[extname(name)];
    if (!type) continue;
    const data = readFileSync(new URL(folder + name, base));
    const compressed = type.startsWith('text/') ? gzipSync(data) : null;
    files.set('/' + folder + name, {type, data, compressed});
  }
}

const host = process.argv.includes('--cloud') ? '0.0.0.0' : '127.0.0.1';
const port = Number(process.env.PORT || 3000);
createServer((req, res) => {
  const path = req.url.split('?')[0];
  const file = files.get(path === '/' ? '/index.html' : path);
  if (!file || !['GET','HEAD'].includes(req.method)) {
    res.writeHead(404).end();
    return;
  }
  const gzip = file.compressed && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  const payload = gzip ? file.compressed : file.data;
  res.writeHead(200, {
    'Content-Type': file.type,
    'Content-Length': payload.length,
    'Cache-Control': file.type.startsWith('text/html') ? 'no-cache' : 'private, max-age=86400',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': 'microphone=(), camera=(), geolocation=()',
    ...(file.compressed ? {'Vary': 'Accept-Encoding'} : {}),
    ...(gzip ? {'Content-Encoding': 'gzip'} : {}),
  });
  res.end(req.method === 'HEAD' ? undefined : payload);
}).listen(port, host, () => console.log('Portrait in Motion at http://localhost:' + port + '/'));
