#!/usr/bin/env node
// S4 QA gate: automated visual + technical checks for one static landing page.
// Usage: node qa.mjs <site-dir | index.html | url> --out <dir> [--baseline <dir>] [--update-baseline]
//        [--hero-only] [--check-external]
// Exit code: 0 PASS, 1 FAIL, 2 INCOMPLETE (a required check could not run), 3 usage / crash.
import { chromium } from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const INPAGE = path.join(HERE, 'lib', 'inpage.js');
const AXE_SRC = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const CHROME_FALLBACK = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const ALL_VIEWPORTS = [[1440, 900], [1024, 768], [820, 1180], [768, 1024], [390, 844]];
const HERO_VIEWPORTS = [[390, 844], [1440, 900]];
const STABILITY_MAX = 0.001; // 0.1 % of pixels may differ between two identical first-viewport shots
const REGRESSION_MAX = 0.005; // 0.5 % changed pixels against the baseline

// ------------------------------------------------------------------ args
function parseArgs(argv) {
  const a = { target: null, out: null, baseline: null, updateBaseline: false, heroOnly: false, checkExternal: false };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    if (x === '--out') a.out = argv[++i];
    else if (x === '--baseline') a.baseline = argv[++i];
    else if (x === '--update-baseline') a.updateBaseline = true;
    else if (x === '--hero-only') a.heroOnly = true;
    else if (x === '--check-external') a.checkExternal = true;
    else if (x.startsWith('--')) throw new Error('unknown option ' + x);
    else if (!a.target) a.target = x;
    else throw new Error('unexpected argument ' + x);
  }
  if (!a.target || !a.out) throw new Error('usage: node qa.mjs <site-dir|index.html|url> --out <dir> [--baseline <dir>] [--update-baseline] [--hero-only] [--check-external]');
  if (a.updateBaseline && !a.baseline) throw new Error('--update-baseline needs --baseline <dir>');
  return a;
}

// ------------------------------------------------------------------ static server
const MIME = { '.html': 'text/html; charset=utf-8', '.htm': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.mp4': 'video/mp4', '.webm': 'video/webm', '.pdf': 'application/pdf' };
function serve(root) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let p;
      try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
      let file = path.normalize(path.join(root, p));
      if (!file.startsWith(path.normalize(root))) { res.writeHead(403).end(); return; }
      try { if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html'); } catch {}
      fs.readFile(file, (err, data) => {
        if (err) { res.writeHead(404, { 'content-type': 'text/plain' }).end('not found'); return; }
        res.writeHead(200, { 'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
        res.end(req.method === 'HEAD' ? undefined : data);
      });
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

async function resolveTarget(target) {
  if (/^https?:\/\//i.test(target)) return { url: target, server: null, label: target };
  const abs = path.resolve(target);
  if (!fs.existsSync(abs)) throw new Error('target not found: ' + abs);
  let dir = abs, page = 'index.html';
  if (fs.statSync(abs).isFile()) { dir = path.dirname(abs); page = path.basename(abs); }
  else if (!fs.existsSync(path.join(abs, 'index.html'))) throw new Error('no index.html in ' + abs);
  const server = await serve(dir);
  const url = `http://127.0.0.1:${server.address().port}/${encodeURIComponent(page)}`;
  return { url, server, label: path.join(dir, page) };
}

// ------------------------------------------------------------------ small helpers
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vpName = (v) => `${v[0]}x${v[1]}`;
const RANK = { PASS: 0, NOT_RUN: 1, WARN: 2, FAIL: 3 };
const worst = (...s) => s.reduce((a, b) => (RANK[b] > RANK[a] ? b : a), 'PASS');
const cap = (list, n = 40) => (list.length > n ? [...list.slice(0, n), { note: `${list.length - n} more not listed` }] : list);
const short = (u) => (u && u.length > 140 ? u.slice(0, 137) + '...' : u);
// First line of an error, without Playwright's call log or terminal colour codes.
const errText = (e) => String((e && e.message) || e).replace(/\u001b\[[0-9;]*m/g, '').split('\n')[0].slice(0, 400);
function needLoaded(ctx) {
  const bad = [...ctx.V, ...ctx.R].filter((v) => v.errors.load);
  if (bad.length) throw new Error(`page did not load in ${bad.length} pass(es), e.g. ${bad[0].viewport}: ${bad[0].errors.load}`);
}

async function launch() {
  try { return await chromium.launch({ channel: 'chrome', headless: true }); }
  catch (e) {
    if (fs.existsSync(CHROME_FALLBACK)) return chromium.launch({ executablePath: CHROME_FALLBACK, headless: true });
    throw e;
  }
}

// Pixel diff runs inside a blank browser page with canvas (no extra npm package).
async function diffPngs(diffPage, bufA, bufB, wantImage) {
  return diffPage.evaluate(async ({ a, b, wantImage }) => {
    const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('png decode failed')); i.src = src; });
    const [ia, ib] = await Promise.all([load('data:image/png;base64,' + a), load('data:image/png;base64,' + b)]);
    const W = Math.max(ia.width, ib.width), H = Math.max(ia.height, ib.height);
    const pix = (img) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); return x.getImageData(0, 0, W, H).data; };
    const A = pix(ia), B = pix(ib);
    let changed = 0, minX = W, minY = H, maxX = -1, maxY = -1;
    const out = wantImage ? new Uint8ClampedArray(W * H * 4) : null;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const k = (y * W + x) * 4;
        const d = Math.max(Math.abs(A[k] - B[k]), Math.abs(A[k + 1] - B[k + 1]), Math.abs(A[k + 2] - B[k + 2]), Math.abs(A[k + 3] - B[k + 3]));
        const hit = d > 10;
        if (hit) { changed++; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
        if (out) {
          if (hit) { out[k] = 255; out[k + 1] = 0; out[k + 2] = 60; out[k + 3] = 255; }
          else { const g = (B[k] * 0.3 + B[k + 1] * 0.59 + B[k + 2] * 0.11) * 0.35 + 165; out[k] = out[k + 1] = out[k + 2] = g; out[k + 3] = 255; }
        }
      }
    }
    let image = null;
    if (out && changed) { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(new ImageData(out, W, H), 0, 0); image = c.toDataURL('image/png'); }
    return { width: W, height: H, sizeA: ia.width + 'x' + ia.height, sizeB: ib.width + 'x' + ib.height, changed, total: W * H, pct: changed / (W * H), bbox: changed ? { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 } : null, image };
  }, { a: bufA.toString('base64'), b: bufB.toString('base64'), wantImage });
}

// ------------------------------------------------------------------ page session plumbing
function watchPage(page, sink) {
  const mainFrame = () => page.mainFrame();
  let inflight = 0;
  sink.lastNet = Date.now();
  const isChild = (req) => { try { return req.frame() !== mainFrame(); } catch { return false; } };
  page.on('request', (r) => { inflight++; sink.lastNet = Date.now(); if (isChild(r)) sink.childUrls.add(r.url()); });
  page.on('requestfinished', (r) => {
    inflight = Math.max(0, inflight - 1); sink.lastNet = Date.now();
    if (sink.recordSizes) sink.sizePromises.push(r.sizes().then((s) => ({ url: r.url(), type: r.resourceType(), child: isChild(r), bytes: s.responseBodySize + s.responseHeadersSize })).catch(() => null));
  });
  page.on('requestfailed', (r) => {
    inflight = Math.max(0, inflight - 1); sink.lastNet = Date.now();
    if (sink.closing) return;
    sink.failures.push({ url: r.url(), type: r.resourceType(), error: (r.failure() || {}).errorText || 'failed', child: isChild(r), viewport: sink.vp });
  });
  page.on('response', (r) => {
    if (sink.closing || r.status() < 400) return;
    sink.failures.push({ url: r.url(), type: r.request().resourceType(), status: r.status(), child: isChild(r.request()), viewport: sink.vp });
  });
  page.on('framenavigated', (f) => { if (f !== mainFrame()) sink.childUrls.add(f.url()); });
  page.on('console', (m) => {
    if (sink.closing || m.type() !== 'error') return;
    sink.console.push({ kind: 'console.error', text: m.text().slice(0, 300), url: m.location().url || '', viewport: sink.vp });
  });
  page.on('pageerror', (e) => { if (!sink.closing) sink.console.push({ kind: 'pageerror', text: String(e.message || e).slice(0, 300), url: '', stack: String(e.stack || '').slice(0, 400), viewport: sink.vp }); });
  return { inflight: () => inflight };
}

async function waitNetIdle(net, sink, idleMs = 500, capMs = 8000) {
  const end = Date.now() + capMs;
  while (Date.now() < end) {
    if (net.inflight() === 0 && Date.now() - sink.lastNet >= idleMs) return true;
    await sleep(100);
  }
  return false;
}

async function settle(page, net, sink) {
  const info = {};
  await page.evaluate(() => document.fonts.ready.then(() => true));
  // LCP describes the opening view. Watch it for 3 s (the WARN line is 2.5 s), then stop before our own scroll:
  // a lazy photo far down the page used to count as the LCP (P0 pilot).
  await page.evaluate(async () => {
    await new Promise((r) => setTimeout(r, Math.max(0, 3000 - performance.now())));
    window.__qa.lcpFrozen = true;
  });
  await page.evaluate(() => window.__qa.scrollThrough());
  const imgEnd = Date.now() + 10000;
  let pending = [];
  while (Date.now() < imgEnd) {
    pending = await page.evaluate(() => window.__qa.imagesPending());
    if (!pending.length) break;
    await sleep(200);
  }
  info.imagesPending = pending;
  const animEnd = Date.now() + 4000;
  let running = [];
  while (Date.now() < animEnd) {
    running = await page.evaluate(() => window.__qa.runningAnimations());
    if (!running.length) break;
    await sleep(150);
  }
  info.runningAnimations = running;
  info.netIdle = await waitNetIdle(net, sink);
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' }));
  await sleep(150);
  return info;
}

async function newSession(browser, vp, sink, extra = {}) {
  const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] }, deviceScaleFactor: 1, reducedMotion: 'no-preference', ...extra });
  await ctx.addInitScript({ path: INPAGE });
  const page = await ctx.newPage();
  const net = watchPage(page, sink);
  return { ctx, page, net };
}

// ------------------------------------------------------------------ the normal-motion pass per viewport
async function viewportPass(browser, diffPage, T, vp, opts, sink, shotsDir) {
  const r = { viewport: vpName(vp), width: vp[0], errors: {} };
  sink.vp = r.viewport;
  sink.recordSizes = vp[0] === 1440;
  const { ctx, page, net } = await newSession(browser, vp, sink);
  const step = async (name, fn) => { try { return await fn(); } catch (e) { r.errors[name] = errText(e); return undefined; } };
  try {
    const resp = await page.goto(T.url, { waitUntil: 'load', timeout: 60000 });
    r.status = resp ? resp.status() : null;
    r.settle = await step('settle', () => settle(page, net, sink));
    const mask = [page.locator('iframe')];
    const first = path.join(shotsDir, `${r.viewport}-first.png`);
    await step('capture', async () => {
      const a = await page.screenshot({ mask, maskColor: '#FF00FF' });
      await sleep(300);
      const b = await page.screenshot({ mask, maskColor: '#FF00FF' });
      fs.writeFileSync(first, a);
      const d = await diffPngs(diffPage, a, b, true);
      r.stability = { pct: d.pct, changed: d.changed, bbox: d.bbox, shot: first };
      if (d.pct > STABILITY_MAX) {
        const p = path.join(shotsDir, `${r.viewport}-first-UNSTABLE-diff.png`);
        if (d.image) fs.writeFileSync(p, Buffer.from(d.image.split(',')[1], 'base64'));
        r.stability.diff = p;
      }
      r.shots = [first];
      if (!opts.heroOnly) {
        const full = path.join(shotsDir, `${r.viewport}-full.png`);
        // A lazy image the settle scroll passed too fast came out blank in the full shot (P0 pilot, CRITIQUE-5):
        // load and decode every image before taking it.
        await page.evaluate(() => Promise.all([...document.images].map((i) => {
          if (i.loading === 'lazy') i.loading = 'eager';
          if (i.complete && i.naturalWidth) return i.decode().catch(() => {});
          return new Promise((res) => { i.addEventListener('load', res, { once: true }); i.addEventListener('error', res, { once: true }); setTimeout(res, 8000); });
        })));
        await sleep(200);
        await page.screenshot({ path: full, fullPage: true, mask, maskColor: '#FF00FF' });
        r.shots.push(full);
      }
    });
    r.snapshot = await step('snapshot', () => page.evaluate((o) => window.__qa.snapshot(o), { hero: opts.heroOnly }));
    r.motion = await step('motion', () => page.evaluate(() => window.__qa.motionLog()));
    r.perf = await step('perf', () => page.evaluate(() => window.__qa.perf()));
    r.collect = await step('collect', () => page.evaluate((o) => window.__qa.collect(o), { hero: opts.heroOnly, tap: vp[0] === 390, dprNeed: vp[0] < 1024 ? 2 : 1 }));
    if (vp[0] === 1440 || vp[0] === 390) {
      r.axe = await step('axe', async () => {
        await page.addScriptTag({ content: AXE_SRC });
        return page.evaluate(async (o) => {
          const res = await window.axe.run(document, { resultTypes: ['violations'], iframes: false });
          const heroH = innerHeight;
          const inHero = (t) => { try { const el = document.querySelector(Array.isArray(t) ? t[0] : t); return !el || el.getBoundingClientRect().top + scrollY < heroH; } catch { return true; } };
          return res.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.filter((n) => !o.hero || inHero(n.target)).map((n) => ({ target: n.target.join(' '), summary: (n.failureSummary || '').split('\n').slice(0, 3).join(' ').slice(0, 300) })) }))
            .filter((v) => v.nodes.length);
        }, { hero: opts.heroOnly });
      });
    }
    if (vp[0] === 1440) r.hover = await step('hover', () => hoverFocusPass(page, opts));
  } catch (e) {
    r.errors.load = errText(e);
  } finally {
    sink.closing = true;
    if (sink.recordSizes) sink.sizes = (await Promise.all(sink.sizePromises)).filter(Boolean);
    sink.recordSizes = false;
    await ctx.close().catch(() => {});
    sink.closing = false;
  }
  return r;
}

// Sideways scroll only, on the narrowest phones (and 400 % zoom at 1280). A no-break pair in an H1 cut the
// headline below 351 px and the five viewports could not see it (inner pages pilot, HERO-CRITIQUE round 1).
async function narrowPass(browser, T, vp, opts, sink) {
  const r = { viewport: vpName(vp), width: vp[0], errors: {} };
  sink.vp = r.viewport;
  const { ctx, page, net } = await newSession(browser, vp, sink);
  try {
    await page.goto(T.url, { waitUntil: 'load', timeout: 60000 });
    await settle(page, net, sink);
    r.collect = await page.evaluate((o) => window.__qa.collect(o), { hero: opts.heroOnly, tap: false, dprNeed: 1 });
  } catch (e) {
    r.errors.load = errText(e);
  } finally {
    sink.closing = true;
    await ctx.close().catch(() => {});
    sink.closing = false;
  }
  return r;
}

// Hover and keyboard-focus states of links/buttons in the first two screens, at 1440.
async function hoverFocusPass(page, opts) {
  const vh = page.viewportSize().height;
  const cands = await page.evaluate(([maxY, lim]) => window.__qa.hoverCandidates(maxY, lim), [opts.heroOnly ? vh : vh * 2, 40]);
  const results = [];
  for (const c of cands) {
    const loc = page.locator(`[data-qa-hover="${c.i}"]`);
    for (const state of ['hover', 'focus']) {
      try {
        await loc.scrollIntoViewIfNeeded({ timeout: 2000 });
        if (state === 'hover') await loc.hover({ force: true, timeout: 3000 });
        else { await page.mouse.move(0, 0); await loc.focus({ timeout: 3000 }); }
        await page.evaluate(() => window.__qa.waitStill(1200));
        const m = await page.evaluate((i) => window.__qa.contrastOf(document.querySelector(`[data-qa-hover="${i}"]`)), c.i);
        for (const x of m) results.push({ state, control: c.selector, ...x });
      } catch (e) {
        results.push({ state, control: c.selector, status: 'unverified', reason: 'could not ' + state + ': ' + String(e.message || e).split('\n')[0].slice(0, 120) });
      }
      if (state === 'focus') await page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur()).catch(() => {});
    }
  }
  await page.mouse.move(0, 0).catch(() => {});
  return { candidates: cands.length, results };
}

// ------------------------------------------------------------------ reduced-motion pass
async function reducedPass(browser, T, vp, opts, sink) {
  const r = { viewport: vpName(vp), errors: {} };
  sink.vp = r.viewport + ' (reduced motion)';
  const { ctx, page, net } = await newSession(browser, vp, sink, { reducedMotion: 'reduce' });
  try {
    await page.goto(T.url, { waitUntil: 'load', timeout: 60000 });
    await settle(page, net, sink);
    await sleep(1200);
    await page.evaluate(() => window.__qa.waitStill(4000));
    r.motion = await page.evaluate(() => window.__qa.motionLog());
    r.styleMutations = await page.evaluate(() => window.__qa.styleMutations());
    r.running = await page.evaluate(() => window.__qa.runningAnimations());
    r.snapshot = await page.evaluate((o) => window.__qa.snapshot(o), { hero: opts.heroOnly });
    r.heroH = vp[1];
  } catch (e) {
    r.errors.load = errText(e);
  } finally {
    sink.closing = true;
    await ctx.close().catch(() => {});
    sink.closing = false;
  }
  return r;
}

// ------------------------------------------------------------------ checks (judges)
function needCollect(V, key) {
  const out = [];
  for (const v of V) {
    if (v.errors.load) throw new Error(`${v.viewport}: page did not load: ${v.errors.load}`);
    if (!v.collect) throw new Error(`${v.viewport}: in-page collection failed: ${v.errors.collect || 'unknown'}`);
    if (v.collect.errors && v.collect.errors[key]) throw new Error(`${v.viewport}: ${key} failed: ${v.collect.errors[key]}`);
    out.push([v, v.collect[key]]);
  }
  return out;
}

const judges = {
  'capture-stability'(ctx) {
    let status = 'PASS';
    const ev = [];
    for (const v of ctx.V) {
      if (v.errors.load || v.errors.capture || !v.stability) { status = worst(status, 'NOT_RUN'); ev.push({ viewport: v.viewport, error: v.errors.load || v.errors.capture || v.errors.settle || 'no capture' }); continue; }
      const s = v.stability;
      const e = { viewport: v.viewport, firstShotDiffPct: +(s.pct * 100).toFixed(3), shot: s.shot };
      if (s.pct > STABILITY_MAX) { status = worst(status, 'FAIL'); e.verdict = 'UNSTABLE'; e.bbox = s.bbox; e.diff = s.diff; }
      if (v.settle) {
        if (v.settle.runningAnimations.length) { status = worst(status, 'WARN'); e.stillRunningAfter4s = v.settle.runningAnimations.slice(0, 6); }
        if (v.settle.imagesPending.length) e.imagesNotLoadedAfter10s = v.settle.imagesPending;
        if (!v.settle.netIdle) e.networkNotIdleAfter8s = true;
      }
      ev.push(e);
    }
    const unstable = ev.filter((e) => e.verdict === 'UNSTABLE').map((e) => e.viewport);
    return { status, summary: unstable.length ? `UNSTABLE capture at ${unstable.join(', ')} (first-viewport shots differ by > 0.1 %)` : status === 'WARN' ? 'stable shots, but some animations never stopped (see evidence)' : status === 'PASS' ? 'two first-viewport shots identical at every size' : 'capture did not complete', evidence: ev };
  },

  'horizontal-overflow'(ctx) {
    let status = 'PASS';
    const ev = [];
    for (const [v, o] of needCollect([...ctx.V, ...ctx.N], 'overflow')) {
      if (o.scrollWidth > o.viewport) { status = worst(status, 'FAIL'); ev.push({ viewport: v.viewport, scrollWidth: o.scrollWidth, viewportWidth: o.viewport, widest: o.offenders }); }
      else if (o.offenders.length && o.rootClipsX) { status = worst(status, 'WARN'); ev.push({ viewport: v.viewport, note: 'no scrollbar because html/body clip overflow-x, but these boxes stick out of the viewport and are cut off', widest: o.offenders }); }
    }
    const fails = ev.filter((e) => e.scrollWidth).map((e) => `${e.viewport} (${e.scrollWidth}px > ${e.viewportWidth}px)`);
    return { status, summary: fails.length ? 'page scrolls sideways at ' + fails.join(', ') : status === 'WARN' ? 'content cut off by overflow-x on html/body' : 'no sideways scroll at any size, 320 included', evidence: ev };
  },

  images(ctx) {
    const by = new Map();
    let count = 0;
    for (const [v, list] of needCollect(ctx.V, 'images')) {
      for (const img of list) {
        count++;
        if (img.status === 'ok' || img.status === 'hidden') continue;
        const key = img.selector + '|' + img.status;
        if (!by.has(key)) by.set(key, { ...img, viewports: [] });
        by.get(key).viewports.push(v.viewport);
      }
    }
    const sev = { broken: 'FAIL', 'not-loaded': 'FAIL', 'no-src': 'FAIL', distorted: 'FAIL', upscaled: 'FAIL', soft: 'WARN', 'svg-no-intrinsic-size': 'WARN', 'hidden-not-loaded': 'WARN' };
    let status = 'PASS';
    const ev = [...by.values()].map((x) => { status = worst(status, sev[x.status] || 'WARN'); return x; });
    ev.sort((a, b) => RANK[sev[b.status]] - RANK[sev[a.status]]);
    const n = (s) => ev.filter((x) => x.status === s).length;
    const parts = ['broken', 'not-loaded', 'distorted', 'upscaled', 'soft'].filter((s) => n(s)).map((s) => `${n(s)} ${s}`);
    return { status, summary: parts.length ? parts.join(', ') + ' (need = rendered px x assumed device pixel ratio / natural px; 2x below 1024 wide)' : `${count} image renders checked, all loaded and sharp`, evidence: cap(ev) };
  },

  fonts(ctx) {
    const map = new Map();
    for (const [v, f] of needCollect(ctx.V, 'fonts')) {
      for (const u of f.used) {
        const key = u.stack + '|' + u.weight + '|' + u.style;
        if (!map.has(key)) map.set(key, { ...u, viewports: [] });
        map.get(key).viewports.push(v.viewport);
      }
    }
    let status = 'PASS';
    const used = [...map.values()];
    const fails = used.filter((u) => u.status === 'fail');
    const warns = used.filter((u) => u.status !== 'fail' && u.notes.some((n) => n.startsWith('weight')));
    if (fails.length) status = 'FAIL'; else if (warns.length) status = 'WARN';
    if (!used.length) return { status: 'NOT_RUN', summary: 'no visible text found to check fonts on', evidence: [] };
    const rendered = [...new Set(used.map((u) => u.rendered).filter(Boolean))];
    const faces = ctx.V.find((v) => v.collect && v.collect.fonts) ? ctx.V.find((v) => v.collect && v.collect.fonts).collect.fonts.faces : [];
    return {
      status,
      summary: fails.length ? 'font not loaded: ' + [...new Set(fails.flatMap((u) => u.notes))].join('; ') : `rendered: ${rendered.join(', ')}` + (warns.length ? ' (some weights not loaded)' : ''),
      evidence: [{ rendered }, ...fails.map((u) => ({ problem: 'FAIL', stack: u.stack, weight: u.weight, notes: u.notes, sample: u.sample })), ...warns.map((u) => ({ problem: 'WARN', stack: u.stack, weight: u.weight, notes: u.notes, sample: u.sample })), { declaredFaces: cap(faces.map((f) => `${f.family} ${f.weight} ${f.style}: ${f.status}`), 30) }],
    };
  },

  contrast(ctx) {
    const fails = new Map(), unver = new Map();
    let measured = 0, minPass = null;
    const add = (map, key, item) => { if (!map.has(key)) map.set(key, { ...item, viewports: [] }); map.get(key).viewports.push(item.viewport); };
    for (const [v, list] of needCollect(ctx.V, 'contrast')) {
      for (const m of list) {
        measured++;
        const item = { viewport: v.viewport, state: 'default', selector: m.selector, text: m.text, fg: m.fg, bg: m.bg, ratio: m.ratio, required: m.required, fontPx: m.size, weight: m.weight, reason: m.reason };
        if (m.status === 'fail') add(fails, m.selector + '|' + m.ratio, item);
        else if (m.status === 'unverified') add(unver, m.selector, item);
        else if (minPass === null || m.ratio < minPass.ratio) minPass = item;
      }
    }
    const hv = ctx.V.find((v) => v.width === 1440);
    let hoverNote = 'hover/focus states not measured (no 1440 pass)';
    let hoverMissing = true;
    if (hv && hv.hover) {
      hoverMissing = false;
      hoverNote = `${hv.hover.candidates} links/buttons in the first two screens re-measured on hover and focus`;
      for (const m of hv.hover.results) {
        const item = { viewport: hv.viewport, state: m.state, control: m.control, selector: m.selector || m.control, text: m.text, fg: m.fg, bg: m.bg, ratio: m.ratio, required: m.required, fontPx: m.size, reason: m.reason };
        if (m.status === 'fail') add(fails, m.state + '|' + item.selector + '|' + m.ratio, item);
        else if (m.status === 'unverified') add(unver, m.state + '|' + item.selector, item);
      }
    } else if (hv && hv.errors.hover) hoverNote = 'hover/focus pass failed: ' + hv.errors.hover;
    if (!measured) return { status: 'NOT_RUN', summary: 'no visible text was measured', evidence: [] };
    const F = [...fails.values()].sort((a, b) => a.ratio - b.ratio), U = [...unver.values()];
    let status = F.length ? 'FAIL' : U.length || hoverMissing ? 'WARN' : 'PASS';
    const summary = (F.length ? `${F.length} text element(s) below WCAG AA, worst ${F[0].ratio}:1 on ${F[0].selector} (${F[0].fg} on ${F[0].bg})` : 'all measured text meets WCAG AA')
      + (U.length ? `; ${U.length} element(s) unverified (text on image/gradient/overlay, judged by eye only)` : '') + `; ${hoverNote}`;
    return { status, summary, evidence: [...cap(F, 40), ...cap(U.map((u) => ({ ...u, unverified: true })), 30), { measuredTextRenders: measured, lowestPassing: minPass }] };
  },

  'text-overflow'(ctx) {
    const by = new Map();
    for (const [v, list] of needCollect(ctx.V, 'textOverflow')) for (const t of list) {
      const key = t.kind + '|' + t.selector;
      if (!by.has(key)) by.set(key, { ...t, viewports: [] });
      by.get(key).viewports.push(v.viewport);
    }
    const ev = [...by.values()];
    return { status: ev.length ? 'FAIL' : 'PASS', summary: ev.length ? `${ev.length} text box(es) clipped or running off-screen` : 'no clipped or off-screen text', evidence: cap(ev) };
  },

  'type-scale'(ctx) {
    let status = 'PASS';
    const ev = [];
    const problems = new Set();
    for (const [v, t] of needCollect(ctx.V, 'typeScale')) {
      const e = { viewport: v.viewport, bodyPx: t.bodySize, mainTextPx: t.mainTextSize, issues: [] };
      if (t.mainTextSize !== null && t.mainTextSize < 15.95) e.issues.push(`main body text is ${t.mainTextSize}px (< 16px)`);
      if (t.smallRunningText.length) e.issues.push(`${t.smallRunningText.length} paragraph(s) of running text under 16px`), (e.smallRunningText = cap(t.smallRunningText, 10));
      const main = t.mainTextSize || t.bodySize;
      const flat = t.h2.filter((h) => h.size <= main + 0.01);
      if (flat.length) e.issues.push(`${flat.length} h2 no larger than body text (${main}px)`), (e.flatH2 = cap(flat, 6));
      const maxH2 = t.h2.length ? Math.max(...t.h2.map((h) => h.size)) : null;
      const lowH1 = maxH2 === null ? [] : t.h1.filter((h) => h.size <= maxH2 + 0.01);
      if (lowH1.length) e.issues.push(`h1 (${lowH1[0].size}px) not larger than the largest h2 (${maxH2}px)`), (e.lowH1 = lowH1);
      e.h1 = t.h1.map((h) => h.size); e.h2 = [...new Set(t.h2.map((h) => h.size))];
      if (e.issues.length) { status = 'FAIL'; e.issues.forEach((i) => problems.add(i.replace(/^\d+ /, ''))); }
      ev.push(e);
    }
    return { status, summary: status === 'FAIL' ? [...problems].slice(0, 4).join('; ') : 'body text >= 16px, h2 above body, h1 above h2 at every size', evidence: ev };
  },

  'tap-targets'(ctx) {
    const v = ctx.V.find((x) => x.width === 390);
    if (!v) return { status: 'NOT_RUN', summary: '390 wide viewport not in this run', evidence: [] };
    const [[, t]] = needCollect([v], 'tap');
    if (!t) throw new Error('tap-target data missing');
    return { status: t.fails.length ? 'FAIL' : 'PASS', summary: t.fails.length ? `${t.fails.length} of ${t.checked} controls smaller than 44x44 px at 390 (${t.inlineExcluded} inline text links excluded)` : `${t.checked} controls all >= 44x44 px at 390 (${t.inlineExcluded} inline text links excluded)`, evidence: cap(t.fails) };
  },

  links(ctx) {
    let status = 'PASS';
    const ev = [];
    for (const a of ctx.anchors) {
      if (a.kind === 'hash' && !a.ok) { status = 'FAIL'; ev.push({ problem: 'anchor target missing', ...a }); }
      else if (a.kind === 'hash-empty' || a.kind === 'javascript') { status = worst(status, 'WARN'); ev.push({ problem: 'placeholder link', ...a }); }
      else if ((a.kind === 'tel' || a.kind === 'mailto' || a.kind === 'sms') && !a.ok) { status = 'FAIL'; ev.push({ problem: 'malformed ' + a.kind + ' link', ...a }); }
      else if (a.kind === 'invalid') { status = 'FAIL'; ev.push({ problem: 'invalid href', ...a }); }
    }
    for (const l of ctx.localLinks) if (l.status !== 200) { status = 'FAIL'; ev.push({ problem: 'local link not 200', href: l.href, status: l.status, error: l.error }); }
    const seen = new Set();
    for (const f of ctx.sink.failures) {
      const key = f.url + '|' + (f.status || f.error);
      if (seen.has(key)) continue;
      seen.add(key);
      const iframe = f.child;
      const favicon = /\/favicon\.ico$/i.test(f.url);
      const aborted = f.error && /ERR_ABORTED/.test(f.error);
      const sev = iframe || favicon || aborted ? 'WARN' : 'FAIL';
      status = worst(status, sev);
      ev.push({ problem: iframe ? 'third-party iframe request failed' : 'page resource failed', severity: sev, url: short(f.url), type: f.type, status: f.status, error: f.error, viewport: f.viewport });
    }
    const counts = ctx.anchors.reduce((m, a) => ((m[a.kind] = (m[a.kind] || 0) + 1), m), {});
    const nFail = ev.filter((e) => e.severity !== 'WARN' && e.problem !== 'placeholder link').length;
    return { status, summary: (nFail ? `${nFail} broken link/resource problem(s)` : 'anchors resolve, local links and page resources load') + ` (links: ${Object.entries(counts).map(([k, n]) => k + ' ' + n).join(', ') || 'none'})`, evidence: cap(ev) };
  },

  'external-links'(ctx) {
    const ext = ctx.anchors.filter((a) => a.kind === 'external');
    if (!ctx.opts.checkExternal) return { status: 'NOT_RUN', summary: `${ext.length} external link(s) recorded, not fetched (use --check-external)`, evidence: cap(ext.map((a) => ({ href: a.href, text: a.text }))) };
    const bad = ctx.externalResults.filter((r) => !(r.status >= 200 && r.status < 400));
    return { status: bad.length ? 'FAIL' : 'PASS', summary: bad.length ? `${bad.length} of ${ctx.externalResults.length} external links failed` : `${ctx.externalResults.length} external links answered`, evidence: cap(ctx.externalResults) };
  },

  console(ctx) {
    needLoaded(ctx);
    const child = ctx.sink.childUrls;
    const seen = new Set();
    const ev = [];
    let status = 'PASS';
    for (const c of ctx.sink.console) {
      const key = c.kind + c.text + c.url;
      if (seen.has(key)) continue;
      seen.add(key);
      const iframe = c.url && child.has(c.url);
      // Chrome asks for /favicon.ico by itself when the page declares no icon.
      const favicon = /\/favicon\.ico$/i.test(c.url) && /Failed to load resource/.test(c.text);
      const sev = iframe || favicon ? 'WARN' : 'FAIL';
      status = worst(status, sev);
      ev.push({ severity: sev, source: iframe ? 'third-party iframe' : favicon ? 'browser favicon request (page declares no <link rel=icon>)' : 'page', ...c });
    }
    const n = ev.filter((e) => e.severity === 'FAIL').length;
    return { status, summary: n ? `${n} console error(s) / uncaught exception(s) from the page` : ev.length ? `${ev.length} error(s), none from the page itself (iframes / favicon)` : 'no console errors', evidence: cap(ev) };
  },

  a11y(ctx) {
    const runs = ctx.V.filter((v) => v.width === 1440 || v.width === 390);
    if (!runs.length) return { status: 'NOT_RUN', summary: 'no 1440 or 390 pass', evidence: [] };
    const by = new Map();
    for (const v of runs) {
      if (!v.axe) throw new Error(`${v.viewport}: axe did not run: ${v.errors.axe || v.errors.load || 'unknown'}`);
      for (const x of v.axe) { if (!by.has(x.id)) by.set(x.id, { ...x, viewports: [] }); by.get(x.id).viewports.push(v.viewport); }
    }
    let status = 'PASS';
    const ev = [...by.values()].map((x) => {
      const sev = x.impact === 'critical' || x.impact === 'serious' ? 'FAIL' : x.impact === 'moderate' ? 'WARN' : 'PASS';
      status = worst(status, sev);
      return { rule: x.id, impact: x.impact, severity: sev, help: x.help, viewports: x.viewports, targets: cap(x.nodes, 8) };
    }).sort((a, b) => RANK[b.severity] - RANK[a.severity]);
    return { status, summary: ev.length ? 'axe: ' + ev.map((e) => `${e.rule} (${e.impact}, ${e.targets.length})`).join(', ') : 'axe-core: no violations at 1440 and 390', evidence: ev };
  },

  'reduced-motion'(ctx) {
    if (!ctx.R.length) return { status: 'NOT_RUN', summary: 'reduced-motion pass did not run', evidence: [] };
    let status = 'PASS';
    const ev = [];
    for (const r of ctx.R) {
      if (r.errors.load) throw new Error(`${r.viewport} reduced-motion pass failed: ${r.errors.load}`);
      const normal = ctx.V.find((v) => v.viewport === r.viewport);
      if (!normal || !normal.snapshot) throw new Error(`${r.viewport}: no normal-motion snapshot to compare against`);
      const inScope = (m) => !ctx.opts.heroOnly || m.y === null || m.y < r.heroH;
      const moving = r.motion.filter((m) => inScope(m) && (m.iterations === Infinity || m.iterations === 'Infinity' || (m.duration || 0) > 10));
      const uniq = new Map();
      for (const m of moving) { const k = m.kind + m.name + m.target; if (!uniq.has(k)) uniq.set(k, { kind: m.kind, property: m.name, target: m.target, durationMs: m.duration, delayMs: m.delay, iterations: String(m.iterations) }); }
      const hidden = [], moved = [];
      for (const [p, s] of Object.entries(r.snapshot)) {
        const n = normal.snapshot[p];
        if (!n || s.fixed) continue;
        if (s.o < 0.05 && n.o >= 0.5) hidden.push({ selector: s.sel, opacityReduced: s.o, opacityNormal: n.o });
        else if (Math.abs(s.x - n.x) > 4 || Math.abs(s.y - n.y) > 4) moved.push({ selector: s.sel, dx: s.x - n.x, dy: s.y - n.y });
      }
      const e = { viewport: r.viewport, animationsUnderReduce: cap([...uniq.values()], 20), scriptAnimated: r.styleMutations, stuckHidden: cap(hidden, 20), offPosition: cap(moved, 20) };
      if (uniq.size || r.styleMutations.length || hidden.length || moved.length) status = 'FAIL';
      ev.push(e);
    }
    const n = ctx.V.find((v) => v.width === 1440) || ctx.V[0];
    const inv = (n && n.motion) || [];
    const longest = inv.reduce((m, a) => Math.max(m, (a.duration || 0) + (a.delay || 0)), 0);
    ev.push({ normalMotionInventory: { viewport: n && n.viewport, animationsAndTransitions: inv.length, longestMs: Math.round(longest), infinite: inv.filter((a) => a.iterations === Infinity || a.iterations === 'Infinity').length } });
    const f = ev.filter((e) => e.viewport && (e.animationsUnderReduce.length || e.scriptAnimated.length || e.stuckHidden.length || e.offPosition.length));
    const what = [];
    for (const e of f) {
      if (e.animationsUnderReduce.length) what.push(`${e.animationsUnderReduce.length} animation(s)/transition(s) still run at ${e.viewport}`);
      if (e.stuckHidden.length) what.push(`${e.stuckHidden.length} element(s) stay invisible at ${e.viewport}`);
      if (e.offPosition.length) what.push(`${e.offPosition.length} element(s) left off-position at ${e.viewport}`);
      if (e.scriptAnimated.length) what.push(`script animation at ${e.viewport}`);
    }
    return { status, summary: status === 'FAIL' ? 'with prefers-reduced-motion: ' + what.join('; ') : `motion stops under prefers-reduced-motion and all content shows (normal motion: ${inv.length} animations, longest ${Math.round(longest)} ms)`, evidence: ev };
  },

  performance(ctx) {
    let status = 'PASS';
    const ev = [];
    let worstCls = 0;
    for (const v of ctx.V) {
      if (!v.perf) throw new Error(`${v.viewport}: no performance data (${v.errors.perf || v.errors.load || 'unknown'})`);
      // CLS = largest session window (gap < 1 s, window < 5 s)
      let best = 0, cur = 0, start = 0, last = -1e9;
      for (const s of v.perf.shifts) {
        if (s.t - last > 1000 || s.t - start > 5000) { cur = 0; start = s.t; }
        cur += s.value; last = s.t; best = Math.max(best, cur);
      }
      worstCls = Math.max(worstCls, best);
      const e = { viewport: v.viewport, cls: +best.toFixed(4) };
      if (best > 0) e.shiftSources = [...new Set(v.perf.shifts.flatMap((s) => s.sources))].slice(0, 6);
      if (best > 0.1) status = worst(status, 'FAIL'); else if (best > 0.05) status = worst(status, 'WARN');
      if (v.width === 390) {
        e.lcpLocalMs = v.perf.lcp ? Math.round(v.perf.lcp.t) : null;
        e.lcpElement = v.perf.lcp && v.perf.lcp.el;
        if (v.perf.lcp && v.perf.lcp.t > 2500) status = worst(status, 'WARN');
      }
      if (v.perf.errors.length) e.observerErrors = v.perf.errors;
      ev.push(e);
    }
    const sizes = ctx.sink.sizes || [];
    if (sizes.length) {
      const total = sizes.reduce((a, s) => a + s.bytes, 0);
      const page = sizes.filter((s) => !s.child).reduce((a, s) => a + s.bytes, 0);
      ev.push({ transfer1440: { requests: sizes.length, totalKB: Math.round(total / 1024), pageOnlyKB: Math.round(page / 1024), iframeKB: Math.round((total - page) / 1024), heaviest: [...sizes].sort((a, b) => b.bytes - a.bytes).slice(0, 5).map((s) => ({ kB: Math.round(s.bytes / 1024), type: s.type, iframe: s.child, url: short(s.url) })) } });
    }
    const lcp = ev.find((e) => 'lcpLocalMs' in e);
    const t = ev.find((e) => e.transfer1440);
    return { status, summary: `worst CLS ${worstCls.toFixed(3)}` + (lcp ? `; LCP at 390 ${lcp.lcpLocalMs} ms (local serving)` : '') + (t ? `; ${t.transfer1440.totalKB} kB over ${t.transfer1440.requests} requests at 1440 (${t.transfer1440.pageOnlyKB} kB page, ${t.transfer1440.iframeKB} kB iframes)` : ''), evidence: ev };
  },

  'visual-regression'(ctx) {
    if (!ctx.opts.baseline) return { status: 'NOT_RUN', summary: 'no --baseline given', evidence: [] };
    if (!ctx.regression || !ctx.regression.compared) return { status: 'NOT_RUN', summary: `no baseline shots in ${ctx.opts.baseline}`, evidence: (ctx.regression && ctx.regression.missing) || [] };
    const R = ctx.regression;
    const changed = R.results.filter((r) => r.pct > REGRESSION_MAX || r.sizeChanged);
    // Identical renders diff at exactly 0, so a smaller change is real too (a one-word headline
    // edit measured 0.26-0.49 %): it does not block, but it is never silent.
    const small = R.results.filter((r) => !changed.includes(r) && r.changedPixels > 0);
    let status = changed.length ? 'FAIL' : R.missing.length ? 'NOT_RUN' : small.length ? 'WARN' : 'PASS';
    if (ctx.opts.updateBaseline && status === 'FAIL') status = 'WARN';
    const list = (xs) => xs.map((c) => `${c.shot} ${(c.pct * 100).toFixed(2)}%`).join(', ');
    return { status, summary: changed.length ? `unreviewed visual change in ${changed.length} shot(s): ` + list(changed) : R.missing.length ? `${R.missing.length} shot(s) have no baseline` : small.length ? `small change (<= 0.5 %, review the diff) in ${small.length} shot(s): ` + list(small) : `${R.results.length} shots identical to the baseline`, evidence: [...R.results, ...R.missing.map((m) => ({ shot: m, missingBaseline: true }))] };
  },
};

const ORDER = ['capture-stability', 'horizontal-overflow', 'images', 'fonts', 'contrast', 'text-overflow', 'type-scale', 'tap-targets', 'links', 'external-links', 'console', 'a11y', 'reduced-motion', 'performance', 'visual-regression'];

// ------------------------------------------------------------------ markdown report
function mdReport(rep) {
  const L = [];
  L.push(`# S4 QA report`, '', `- Target: \`${rep.target}\``, `- At: ${rep.at}`, `- Viewports: ${rep.viewports.join(', ')}${rep.heroOnly ? ' (hero only)' : ''}`, `- **Verdict: ${rep.verdict}**`, '');
  L.push('| Check | Status | Required | Summary |', '|---|---|---|---|');
  for (const c of rep.checks) L.push(`| ${c.id} | ${c.status} | ${c.required ? 'yes' : 'no'} | ${String(c.summary).replace(/\|/g, '\\|')} |`);
  L.push('');
  for (const c of rep.checks) {
    if (c.status === 'PASS' && c.id !== 'performance') continue;
    L.push(`## ${c.id}: ${c.status}`, '', c.summary, '');
    for (const e of c.evidence.slice(0, 15)) L.push('- `' + JSON.stringify(e).slice(0, 600).replace(/`/g, "'") + '`');
    if (c.evidence.length > 15) L.push(`- ... ${c.evidence.length - 15} more in qa-report.json`);
    L.push('');
  }
  L.push('Screenshots: `shots/`. Judged by machine only: taste, composition and copy are the critic\'s job.');
  return L.join('\n') + '\n';
}

// ------------------------------------------------------------------ main
async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const outDir = path.resolve(opts.out);
  const shotsDir = path.join(outDir, 'shots');
  fs.mkdirSync(shotsDir, { recursive: true });
  for (const f of fs.readdirSync(shotsDir)) if (f.endsWith('.png')) fs.unlinkSync(path.join(shotsDir, f));
  const T = await resolveTarget(opts.target);
  const viewports = opts.heroOnly ? HERO_VIEWPORTS : ALL_VIEWPORTS;
  const sink = { failures: [], console: [], childUrls: new Set(), sizePromises: [], sizes: null, closing: false };
  const browser = await launch();
  const ctx = { opts, V: [], N: [], R: [], sink, anchors: [], localLinks: [], externalResults: [], regression: null };
  const checks = [];
  try {
    const diffCtx = await browser.newContext();
    const diffPage = await diffCtx.newPage();
    for (const vp of viewports) {
      process.stderr.write(`[qa] ${vpName(vp)} ...\n`);
      ctx.V.push(await viewportPass(browser, diffPage, T, vp, opts, sink, shotsDir));
    }
    process.stderr.write('[qa] overflow at 320x640 ...\n');
    ctx.N.push(await narrowPass(browser, T, [320, 640], opts, sink));
    for (const vp of [[1440, 900], [390, 844]]) {
      process.stderr.write(`[qa] reduced motion ${vpName(vp)} ...\n`);
      ctx.R.push(await reducedPass(browser, T, vp, opts, sink));
    }
    // links: anchors from the 1440 pass (fall back to any pass)
    const withAnchors = ctx.V.find((v) => v.width === 1440 && v.collect && v.collect.anchors) || ctx.V.find((v) => v.collect && v.collect.anchors);
    if (withAnchors) {
      ctx.anchors = withAnchors.collect.anchors;
      const local = [...new Set(ctx.anchors.filter((a) => a.kind === 'local').map((a) => a.url.split('#')[0]))];
      for (const href of local) {
        try { const r = await fetch(href, { signal: AbortSignal.timeout(8000) }); ctx.localLinks.push({ href, status: r.status }); }
        catch (e) { ctx.localLinks.push({ href, status: 0, error: String(e.message || e) }); }
      }
      if (opts.checkExternal) {
        const ext = [...new Set(ctx.anchors.filter((a) => a.kind === 'external').map((a) => a.url))];
        for (const href of ext) {
          let status = 0, error;
          try {
            let r = await fetch(href, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(10000) });
            if (r.status === 405 || r.status === 403) r = await fetch(href, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(10000) });
            status = r.status;
          } catch (e) { error = String(e.message || e); }
          ctx.externalResults.push({ href: short(href), status, error });
        }
      }
    }
    // visual regression against the baseline dir
    if (opts.baseline) {
      const base = path.resolve(opts.baseline);
      ctx.regression = { compared: 0, results: [], missing: [] };
      const diffDir = path.join(outDir, 'diff');
      for (const v of ctx.V) for (const shot of v.shots || []) {
        const name = path.basename(shot);
        const bfile = path.join(base, name);
        if (!fs.existsSync(bfile)) { ctx.regression.missing.push(name); continue; }
        const d = await diffPngs(diffPage, fs.readFileSync(bfile), fs.readFileSync(shot), true);
        ctx.regression.compared++;
        const res = { shot: name, pct: +d.pct.toFixed(5), changedPixels: d.changed, bbox: d.bbox, sizeChanged: d.sizeA !== d.sizeB, baselineSize: d.sizeA, currentSize: d.sizeB };
        if (d.image) { fs.mkdirSync(diffDir, { recursive: true }); res.diff = path.join(diffDir, name.replace('.png', '-diff.png')); fs.writeFileSync(res.diff, Buffer.from(d.image.split(',')[1], 'base64')); }
        ctx.regression.results.push(res);
      }
    }
    await diffCtx.close();
  } finally {
    await browser.close().catch(() => {});
    if (T.server) T.server.close();
  }

  for (const id of ORDER) {
    const required = id === 'external-links' ? false : id === 'visual-regression' ? !!opts.baseline && !opts.updateBaseline : true;
    let c;
    try { c = judges[id](ctx); }
    catch (e) { c = { status: 'NOT_RUN', summary: 'check could not run: ' + errText(e), evidence: [{ error: String(e && e.stack || e).replace(/\u001b\[[0-9;]*m/g, '').slice(0, 1200) }] }; }
    checks.push({ id, status: c.status, required, summary: c.summary, evidence: c.evidence || [] });
  }
  const verdict = checks.some((c) => c.status === 'FAIL') ? 'FAIL' : checks.some((c) => c.required && c.status === 'NOT_RUN') ? 'INCOMPLETE' : 'PASS';
  const report = { tool: 's4-qa', version: 1, target: T.label, at: new Date().toISOString(), viewports: viewports.map(vpName), verdict, checks };
  if (opts.heroOnly) report.heroOnly = true;
  if (opts.updateBaseline) {
    if (verdict === 'PASS') {
      const base = path.resolve(opts.baseline);
      fs.mkdirSync(base, { recursive: true });
      for (const v of ctx.V) for (const s of v.shots || []) fs.copyFileSync(s, path.join(base, path.basename(s)));
      report.baselineUpdated = base;
    } else report.baselineUpdated = `refused: verdict is ${verdict}`;
  }
  fs.writeFileSync(path.join(outDir, 'qa-report.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(path.join(outDir, 'qa-report.md'), mdReport({ ...report, heroOnly: opts.heroOnly }));
  const pad = (s, n) => String(s).padEnd(n);
  process.stdout.write(`S4 QA ${verdict}  ${T.label}\n` + checks.map((c) => `  ${pad(c.status, 8)} ${pad(c.id, 20)} ${c.summary.slice(0, 150)}`).join('\n') + `\n  report: ${path.join(outDir, 'qa-report.md')}\n` + (report.baselineUpdated ? `  baseline: ${report.baselineUpdated}\n` : ''));
  process.exitCode = verdict === 'PASS' ? 0 : verdict === 'FAIL' ? 1 : 2;
}

main().catch((e) => { process.stderr.write('[qa] crashed: ' + (e && e.stack || e) + '\n'); process.exitCode = 3; });
