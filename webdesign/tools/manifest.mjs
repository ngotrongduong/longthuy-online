#!/usr/bin/env node
// S4 V3 image manifest validator (IMAGE-SYSTEM.md).
//
//   node webdesign/tools/manifest.mjs <client>/IMAGE-MANIFEST.md                 validate the rows
//   node webdesign/tools/manifest.mjs <client>/IMAGE-MANIFEST.md --html <index>  + every page image has a row
//   node webdesign/tools/manifest.mjs <client>/IMAGE-MANIFEST.md --sheet         build img/contact-sheet.png
//
// Writes <client>/img/manifest-report.json. Exit 0 = PASS, 1 = FAIL, 2 = usage / tool missing.

import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join, resolve, isAbsolute } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const COLS = ['id', 'file', 'role', 'subject', 'art', 'ratio', 'focal', 'tone', 'source', 'licence', 'viewed', 'approved'];
const PROMPT_KEYS = ['Subject', 'Camera', 'Light', 'Composition', 'Palette', 'Exclude'];
const placeholder = (c) => !c || /^<[^>]*>$/.test(c) || c === '...' || /^stock \/ AI \/ client$/i.test(c);

export function parseManifest(md) {
  const rows = [];
  let header = false;
  for (const line of md.split(/\r?\n/)) {
    if (!/^\s*\|/.test(line) || /^\s*\|\s*-{2,}/.test(line)) continue;
    const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    if (!header) { if (/^ID$/i.test(cells[0])) header = cells.length; continue; }
    rows.push(Object.fromEntries(COLS.map((k, i) => [k, cells[i] || ''])));
  }
  return { rows, header };
}

export function validate(path, opts = {}) {
  const md = readFileSync(path, 'utf8');
  const base = dirname(path);
  const { rows, header } = parseManifest(md);
  const fails = [], warns = [], ev = [];
  if (!header) fails.push('no table header starting with "| ID |"');
  else if (header < COLS.length) fails.push(`table has ${header} columns, the V3 manifest has ${COLS.length} (ID, File/URL, Role, Subject, Art direction, Ratio, Focal point, Tone, Source, Licence, Viewed at ship crop, Approved)`);
  if (!rows.length) fails.push('no image rows');
  const ids = new Set();
  for (const r of rows) {
    const tag = `row ${r.id || '?'}`;
    const empty = COLS.filter((k) => placeholder(r[k]));
    if (empty.length) { fails.push(`${tag}: empty or placeholder cells: ${empty.join(', ')}`); continue; }
    if (ids.has(r.id)) fails.push(`${tag}: duplicate ID`); ids.add(r.id);
    const src = r.source.toLowerCase();
    if (/^stock/.test(src)) {
      if (!/https?:\/\//.test(r.file + ' ' + r.source)) fails.push(`${tag}: stock image without its source URL`);
      if (!/licen[cs]e/i.test(r.licence)) fails.push(`${tag}: stock licence not named (e.g. "Unsplash licence")`);
    } else if (/^ai/.test(src)) {
      const pf = ['md', 'txt'].map((x) => join(base, 'img', 'prompts', `${r.id}.${x}`)).find(existsSync);
      if (!pf) fails.push(`${tag}: AI image without its shot brief img/prompts/${r.id}.md`);
      else {
        const p = readFileSync(pf, 'utf8');
        const miss = PROMPT_KEYS.filter((k) => !new RegExp(`^\\s*[-*]?\\s*\\**${k}\\**\\s*:\\s*\\S.{6,}`, 'mi').test(p));
        if (miss.length) fails.push(`${tag}: shot brief is generic — missing ${miss.join(', ')} (IMAGE-SYSTEM.md, AI shot brief)`);
      }
    } else if (/^client/.test(src)) {
      if (!/permission/i.test(r.licence)) fails.push(`${tag}: client photo without recorded permission`);
    } else fails.push(`${tag}: source must start with stock, AI or client`);
    if (!/^yes\b/i.test(r.viewed)) fails.push(`${tag}: not viewed at its shipping crop`);
    if (!/^yes\b/i.test(r.approved)) fails.push(`${tag}: not approved`);
  }
  if (rows.length >= 2) {
    const sheet = ['png', 'jpg'].map((x) => join(base, 'img', `contact-sheet.${x}`)).find(existsSync);
    if (!sheet) fails.push('no img/contact-sheet.png: the set rule is judged on one sheet of all images (--sheet builds it)');
    const set = md.match(/^Set check:\s*(.{30,})$/mi);
    if (!set) fails.push('no "Set check: <one-shoot judgement ≥30 chars>" line after viewing the contact sheet');
    else ev.push('set check: ' + set[1].slice(0, 100));
  }
  ev.push(`${rows.length} image rows`);
  if (opts.html) {
    const html = readFileSync(opts.html, 'utf8');
    const used = pageImages(html);
    const key = (u) => { const m = u.match(/photo-[0-9a-z-]+/i); return m ? m[0] : u.split('?')[0].replace(/^\.?\//, '').toLowerCase(); };
    const known = rows.map((r) => key(r.file));
    const missing = used.filter((u) => !known.some((k) => k && (key(u) === k || key(u).endsWith(k) || k.endsWith(key(u)))));
    if (missing.length) fails.push(`page images without a manifest row: ${missing.slice(0, 6).join(' , ')}`);
    const unused = rows.filter((r) => !used.some((u) => key(u) === key(r.file) || key(u).endsWith(key(r.file)) || key(r.file).endsWith(key(u))));
    if (unused.length) warns.push(`manifest rows not on the page: ${unused.map((r) => r.id).join(', ')}`);
    ev.push(`${used.length} images on the page`);
  }
  const verdict = fails.length ? 'FAIL' : 'PASS';
  const report = { tool: 's4-manifest', manifest: path, at: new Date().toISOString(), verdict, fails, warns, evidence: ev };
  // only inside a client folder that already has img/ (never litter templates/ or other folders)
  if (existsSync(join(base, 'img'))) writeFileSync(join(base, 'img', 'manifest-report.json'), JSON.stringify(report, null, 2));
  return report;
}

export function pageImages(html) {
  const out = new Set();
  for (const m of html.matchAll(/<img\b[^>]*?\ssrc\s*=\s*["']([^"']+)["']/gi)) out.add(m[1]);
  for (const m of html.matchAll(/\ssrcset\s*=\s*["']([^"']+)["']/gi)) for (const part of m[1].split(',')) out.add(part.trim().split(/\s+/)[0]);
  for (const m of html.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) if (/\.(jpe?g|png|webp|avif)(\?|$)|images\.(unsplash|pexels)/i.test(m[1])) out.add(m[1]);
  for (const m of html.matchAll(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/gi)) out.add(m[1]);
  return [...out].filter((u) => u && !/^data:/i.test(u) && !/\{\{/.test(u) && !/\.svg(\?|$)/i.test(u));
}

async function sheet(path) {
  const base = dirname(path);
  const { rows } = parseManifest(readFileSync(path, 'utf8'));
  let pw;
  try { pw = await import(pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), 'node_modules', 'playwright-core', 'index.mjs')).href); }
  catch { console.log('NOT_RUN: playwright-core is not installed in webdesign/tools (npm install --prefix webdesign/tools)'); return 2; }
  // Local images are inlined: a setContent page is about:blank, which Chrome forbids from loading file:// URLs.
  const mime = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', avif: 'image/avif', svg: 'image/svg+xml' };
  const src = (f) => {
    if (/^https?:/.test(f)) return f;
    const p = isAbsolute(f) ? f : resolve(base, f);
    if (!existsSync(p)) return 'missing:' + f;
    return `data:${mime[p.split('.').pop().toLowerCase()] || 'application/octet-stream'};base64,${readFileSync(p).toString('base64')}`;
  };
  const cells = rows.filter((r) => r.file && !placeholder(r.file)).map((r) =>
    `<figure><img src="${src(r.file)}"><figcaption>${r.id} · ${r.role} · ${r.tone}</figcaption></figure>`).join('');
  const html = `<!doctype html><style>body{margin:0;background:#222;font:13px system-ui;color:#ddd;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:8px}
figure{margin:0}img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block}figcaption{padding:4px 2px}</style>${cells}`;
  const b = await pw.chromium.launch({ channel: 'chrome' });
  const pg = await b.newPage({ viewport: { width: 1600, height: 900 } });
  await pg.setContent(html, { waitUntil: 'networkidle' });
  const out = join(base, 'img', 'contact-sheet.png');
  mkdirSync(dirname(out), { recursive: true });
  await pg.screenshot({ path: out, fullPage: true });
  const broken = await pg.$$eval('img', (els) => els.filter((e) => !e.naturalWidth).length);
  await b.close();
  if (broken) { console.log(`FAIL: ${broken} image(s) did not load on the contact sheet ${out}`); return 1; }
  console.log(`contact sheet: ${out} (${rows.length} rows). LOOK at it, then write the "Set check:" line.`);
  return 0;
}

async function main() {
  const a = process.argv.slice(2);
  const path = a[0];
  if (!path || !existsSync(path)) { console.log('usage: manifest.mjs <IMAGE-MANIFEST.md> [--html <index.html>] [--sheet]'); return 2; }
  if (a.includes('--sheet')) return sheet(resolve(path));
  const hi = a.indexOf('--html');
  const r = validate(resolve(path), { html: hi >= 0 ? resolve(a[hi + 1]) : null });
  console.log(`manifest: ${r.verdict}`);
  for (const f of r.fails) console.log('  FAIL ' + f);
  for (const w of r.warns) console.log('  WARN ' + w);
  for (const e of r.evidence) console.log('  · ' + e);
  return r.verdict === 'PASS' ? 0 : 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().then((c) => { process.exitCode = c; });
