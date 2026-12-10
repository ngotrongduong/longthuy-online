// Brings pictures from a ChatGPT chat (browser pane) to disk, no owner needed.
// Usage: node webdesign/tools/chatgpt-receive.mjs <out-dir> [port=18931]
// On the chat page: navigate to
//   http://127.0.0.1:<port>/receive.html#back=<encoded chat url>&files=<name.webp>|<base64>~<name2.webp>|<base64>
// Each file is written to <out-dir>/<name>; an existing file is never overwritten (answer 409).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve(process.argv[2] || '');
const port = Number(process.argv[3] || 18931);
if (!process.argv[2]) { console.error('usage: chatgpt-receive.mjs <out-dir> [port]'); process.exit(2); }
fs.mkdirSync(outDir, { recursive: true });

const page = `<!doctype html><meta charset="utf-8"><title>receive</title><pre id="log">receiving…</pre><script>
const h = new URLSearchParams(location.hash.slice(1)); const log = t => document.getElementById('log').textContent += '\\n' + t;
(async () => { for (const part of (h.get('files') || '').split('~').filter(Boolean)) {
  const i = part.indexOf('|'); const name = part.slice(0, i);
  const r = await fetch('/save?name=' + encodeURIComponent(name), { method: 'POST', body: part.slice(i + 1) });
  log(name + ': ' + r.status + ' ' + await r.text()); }
  const back = h.get('back'); if (back) setTimeout(() => location.href = back, 800); })();
</script>`;

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'GET' && url.pathname === '/receive.html') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(page); }
  if (req.method === 'POST' && url.pathname === '/save') {
    const name = url.searchParams.get('name') || '';
    if (!/^[\w.-]+\.(webp|png|jpg|jpeg|gif)$/i.test(name)) { res.writeHead(400); return res.end('bad name (needs an image extension)'); }
    const file = path.join(outDir, name);
    if (fs.existsSync(file)) { res.writeHead(409); return res.end('exists, not overwritten'); }
    const chunks = []; req.on('data', c => chunks.push(c));
    req.on('end', () => {
      const b64 = Buffer.concat(chunks).toString().replace(/^data:[^,]+,/, '').replace(/ /g, '+');
      const buf = Buffer.from(b64, 'base64'); fs.writeFileSync(file, buf, { flag: 'wx' });
      console.log('saved', file, buf.length, 'bytes'); res.writeHead(200); res.end(buf.length + ' bytes');
    });
    return;
  }
  res.writeHead(404); res.end();
}).listen(port, '127.0.0.1', () => console.log('chatgpt-receive on', port, '->', outDir));
