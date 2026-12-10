#!/usr/bin/env node
// S4 Visual Excellence V3: the workflow state and the hard gates for one website.
//
//   node webdesign/tools/s4.mjs init <slug> --mode new|copy|redesign [--master <dir>] [--level L1|L2|L3]
//   node webdesign/tools/s4.mjs status <slug>          where it stands, what is stale, the next command
//   node webdesign/tools/s4.mjs check <slug> [stage]   run a stage's gate, change nothing
//   node webdesign/tools/s4.mjs advance <slug>         run the current stage's gate; only a PASS moves on
//   node webdesign/tools/s4.mjs back <slug> <stage> "reason"   return to an earlier stage (later ones reopen)
//   node webdesign/tools/s4.mjs issue <slug> add "text" | close <n>
//   node webdesign/tools/s4.mjs except <slug> <check-id> "reason" --by owner|orchestrator
//   node webdesign/tools/s4.mjs can-deploy <slug>      exit 0 only when every gate passed and is fresh
//   node webdesign/tools/s4.mjs template-check <master-dir>
//   node webdesign/tools/s4.mjs selftest               proves that failed gates block (temp client)
//
// State lives in webdesign/clients/<slug>/STATUS.json (+ STATUS.md for people). Only this script writes it.
// Exit codes: 0 PASS, 1 FAIL / refused, 2 usage error.

import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, statSync, rmSync } from 'node:fs';
import { join, resolve, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const WEB = resolve(HERE, '..');
let CLIENTS = join(WEB, 'clients');

export const STAGES = [
  { n: 1, id: 'research', name: 'Research and visual analysis' },
  { n: 2, id: 'concepts', name: 'Art direction: 2-3 creative concepts (or inherited concept + fit check)' },
  { n: 3, id: 'selection', name: 'Selection of the strongest concept' },
  { n: 4, id: 'design-system', name: 'Complete design system' },
  { n: 5, id: 'images', name: 'Image art direction and production' },
  { n: 6, id: 'hero-prototype', name: 'Hero and above-the-fold prototype' },
  { n: 7, id: 'hero-gate', name: 'Hero visual review and approval gate' },
  { n: 8, id: 'full-build', name: 'Full website construction' },
  { n: 9, id: 'auto-qa', name: 'Automated visual and technical QA' },
  { n: 10, id: 'critique', name: 'Independent design critique + facts review' },
  { n: 11, id: 'refinement', name: 'Refinement and re-evaluation' },
  { n: 12, id: 'final', name: 'Final visual approval and documentation' },
];

// The weighted rubric (templates/CRITIQUE.md). Order and weights are fixed.
export const RUBRIC = [
  ['Art direction', 15, 7], ['Composition', 15, 7], ['Image quality', 15, 7],
  ['Typography', 10, 6], ['Visual hierarchy', 10, 6], ['Color', 10, 6],
  ['Responsive', 10, 6], ['Spacing', 5, 6], ['Component', 5, 6], ['Motion', 5, 6],
];
const PASS_TOTAL = 80;
// House standards (the owner's orders). Only the owner can except these.
const OWNER_ONLY = new Set(['house-map', 'house-noindex', 'house-banner', 'house-footer', 'house-reduced-motion']);

// ------------------------------------------------------------------ small helpers
const args = process.argv.slice(2);
const flag = (k) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : undefined; };
const read = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : null);
const mtime = (p) => (existsSync(p) ? statSync(p).mtimeMs : 0);
const now = () => new Date().toISOString();
const dir = (slug) => join(CLIENTS, slug);
const rel = (p) => p.replace(WEB + '\\', 'webdesign/').replace(WEB + '/', 'webdesign/').replace(/\\/g, '/');
const ok = (summary, evidence = []) => ({ status: 'PASS', summary, evidence });
const bad = (summary, evidence = []) => ({ status: 'FAIL', summary, evidence });

function loadState(slug) {
  const p = join(dir(slug), 'STATUS.json');
  if (!existsSync(p)) throw new Error(`no STATUS.json for "${slug}": run init first`);
  return JSON.parse(readFileSync(p, 'utf8'));
}

function saveState(st) {
  const d = dir(st.slug);
  writeFileSync(join(d, 'STATUS.json'), JSON.stringify(st, null, 2) + '\n');
  writeFileSync(join(d, 'STATUS.md'), renderMd(st));
}

function renderMd(st) {
  const L = [];
  L.push(`# Workflow status — ${st.slug}`, '');
  L.push(`Written by \`webdesign/tools/s4.mjs\` only; do not edit by hand. Standard: S4 Visual Excellence V3.`, '');
  L.push(`- Mode: **${st.mode}**${st.master ? ` (master \`${st.master}\`)` : ''}${st.level ? `, level ${st.level}` : ''}`);
  L.push(`- Current stage: **${st.current > 12 ? 'DONE' : `${st.current}. ${STAGES[st.current - 1].name}`}**`);
  L.push(`- Updated: ${st.updated}`, '');
  L.push('| # | Stage | State | Gate | When | Evidence |', '|---|---|---|---|---|---|');
  for (const s of STAGES) {
    const g = st.gates[s.id];
    const state = st.completed.includes(s.id) ? 'complete' : s.n === st.current ? 'current' : 'open';
    L.push(`| ${s.n} | ${s.name} | ${state} | ${g ? g.status : '—'} | ${g ? g.at.slice(0, 16) : ''} | ${g ? (g.evidence || []).slice(0, 3).join('<br>') : ''} |`);
  }
  L.push('', '## Remaining issues');
  const open = st.issues.filter((i) => !i.closed);
  L.push(...(open.length ? open.map((i) => `- [${i.n}] ${i.text} (${i.at.slice(0, 10)})`) : ['- none recorded']));
  L.push('', '## Approved exceptions');
  L.push(...(st.exceptions.length ? st.exceptions.map((e) => `- \`${e.check}\` by ${e.by}: ${e.reason} (${e.at.slice(0, 10)})`) : ['- none']));
  L.push('', '## Gate history (latest 15)');
  L.push(...st.history.slice(-15).map((h) => `- ${h.at.slice(0, 16)} ${h.event}${h.stage ? ` [${h.stage}]` : ''}: ${h.note || ''}`));
  return L.join('\n') + '\n';
}

// ------------------------------------------------------------------ parsers
function section(md, num) {
  // "## 5. Typography system" ... up to the next "## "
  const re = new RegExp(`^##\\s*${num}\\.[^\\n]*\\n([\\s\\S]*?)(?=^##\\s|(?![\\s\\S]))`, 'm');
  const m = md.match(re);
  return m ? m[1] : null;
}
function tableRows(text) {
  return (text || '').split(/\r?\n/).filter((l) => /^\s*\|/.test(l) && !/^\s*\|\s*-{2,}/.test(l))
    .map((l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
}
const placeholder = (c) => c === '' || /^<[^>]*>$/.test(c) || /^\.\.\.$/.test(c);

function hexToRgb(h) {
  const m = h.replace('#', '');
  const v = m.length === 3 ? m.split('').map((x) => x + x).join('') : m;
  return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16));
}
function lum([r, g, b]) {
  const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
export function contrast(a, b) {
  const [x, y] = [lum(hexToRgb(a)), lum(hexToRgb(b))].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

// The critique table: | # | Category | Weight | Score | ... rows 1-10 (or 1-5 for the hero gate).
export function parseCritique(md, rows = 10) {
  const out = [];
  for (const r of tableRows(md)) {
    const n = Number(r[0]);
    if (!Number.isInteger(n) || n < 1 || n > 10) continue;
    const num = (c) => (c === undefined || c === '' ? NaN : Number(String(c).replace(/\*/g, '')));
    out[n - 1] = { n, name: r[1], weight: num(r[2]), score: num(r[3]) };
  }
  const missing = [];
  for (let i = 0; i < rows; i++) if (!out[i] || !Number.isFinite(out[i].score)) missing.push(i + 1);
  return { rows: out.slice(0, rows), missing };
}

export function judgeCritique(md, rows = 10) {
  const { rows: rs, missing } = parseCritique(md, rows);
  const ev = [];
  if (missing.length) return bad(`critique table incomplete: no score for categories ${missing.join(', ')}`);
  const fails = [];
  rs.forEach((r, i) => {
    const [name, w, floor] = RUBRIC[i];
    if (r.weight !== w) fails.push(`category ${i + 1} (${name}) weight ${r.weight}, rubric says ${w}`);
    if (r.score < 1 || r.score > 10) fails.push(`category ${i + 1} score ${r.score} out of 1-10`);
    const need = rows === 5 ? 7 : floor;
    if (r.score < need) fails.push(`category ${i + 1} (${name}) ${r.score} < floor ${need}`);
    if (r.score <= 4) fails.push(`category ${i + 1} (${name}) ${r.score} ≤ 4: automatic fail`);
  });
  if (rows === 10) {
    const total = rs.reduce((s, r, i) => s + r.score * RUBRIC[i][1], 0) / 10;
    ev.push(`weighted total recomputed = ${total.toFixed(1)}/100`);
    if (total < PASS_TOTAL) fails.push(`weighted total ${total.toFixed(1)} < ${PASS_TOTAL}`);
  }
  // objective errors: the section must exist and say none
  const oe = md.match(/##\s*Objective errors[^\n]*\n([\s\S]*?)(?=\n##\s|$)/i);
  if (!oe) fails.push('no "## Objective errors" section');
  else {
    const bullets = oe[1].split(/\r?\n/).filter((l) => /^\s*[-*]\s+\S/.test(l));
    const listed = bullets.filter((l) => !/^\s*[-*]\s+none\b/i.test(l));
    if (listed.length || (!bullets.length && !/\bnone\b/i.test(oe[1]))) fails.push(`objective errors listed (any one fails the page): ${listed.slice(0, 3).join(' / ').trim()}`);
  }
  return fails.length ? bad(fails[0], [...fails, ...ev]) : ok('rubric gate passed (scores recomputed, not trusted)', ev);
}

function readQa(p, st) {
  const raw = read(p);
  if (!raw) return { r: bad(`no QA report at ${rel(p)}`) };
  let j; try { j = JSON.parse(raw); } catch { return { r: bad(`QA report is not JSON: ${rel(p)}`) }; }
  if (j.tool !== 's4-qa') return { r: bad(`not an s4-qa report: ${rel(p)}`) };
  const excepted = new Set(st.exceptions.map((e) => e.check));
  const blocking = (j.checks || []).filter((c) => (c.status === 'FAIL' || (c.required && c.status === 'NOT_RUN')) && !excepted.has(c.id));
  const ev = [rel(p), `verdict in report: ${j.verdict}`];
  for (const c of j.checks || []) if (excepted.has(c.id) && c.status !== 'PASS') ev.push(`${c.id} ${c.status} — excepted`);
  if (blocking.length) return { j, r: bad(`QA blocking: ${blocking.map((c) => `${c.id}=${c.status}`).join(', ')}`, [...ev, ...blocking.map((c) => `${c.id}: ${c.summary || ''}`)]) };
  return { j, r: ok(`QA passed${ev.length > 2 ? ' with approved exceptions' : ''}`, ev) };
}

function fresh(report, site, label) {
  if (!existsSync(report)) return null;
  return mtime(report) >= mtime(site) ? null : `${label} is older than site/index.html (page changed after the check): re-run it`;
}

function latestCritique(d) {
  const fs = existsSync(d) ? readdirSync(d).filter((f) => /^CRITIQUE-(\d+)\.md$/.test(f)) : [];
  fs.sort((a, b) => Number(b.match(/\d+/)[0]) - Number(a.match(/\d+/)[0]));
  return fs.length ? join(d, fs[0]) : null;
}

function runNode(script, a) {
  const r = spawnSync(process.execPath, [join(HERE, script), ...a], { encoding: 'utf8' });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
}

// ------------------------------------------------------------------ the gates
export function gate(st, id) {
  const d = dir(st.slug);
  const site = join(d, 'site', 'index.html');
  const ad = read(join(d, 'ART-DIRECTION.md'));
  const copy = st.mode === 'copy';
  switch (id) {
    case 'research': {
      const f = [];
      const dossier = read(join(d, 'DOSSIER.md'));
      if (!dossier || dossier.split('\n').length < 30) f.push('DOSSIER.md missing or under 30 lines');
      const refs = existsSync(join(d, 'refs')) ? readdirSync(join(d, 'refs')).filter((x) => /\.(png|jpe?g|webp)$/i.test(x)) : [];
      if (!copy && refs.length < 3) f.push(`refs/ holds ${refs.length} viewed reference screenshots; a new design direction needs 3-5`);
      if (st.mode === 'redesign') {
        const a = join(d, 'audit', 'qa-report.json');
        if (!existsSync(a)) f.push('redesign: no audit/qa-report.json of the existing site (run qa.mjs on it)');
        if (!existsSync(join(d, 'audit', 'AUDIT-CRITIQUE.md'))) f.push('redesign: no audit/AUDIT-CRITIQUE.md (rubric score of the old site)');
      }
      return f.length ? bad(f[0], f) : ok('dossier and references present', [rel(join(d, 'DOSSIER.md')), `${refs.length} reference shots`]);
    }
    case 'concepts': {
      if (!ad) return bad('no ART-DIRECTION.md');
      const s3 = section(ad, 3) || '';
      if (copy) {
        const inh = ad.match(/^Inherited concept:\s*(.+)$/m);
        const fit = ad.match(/^Fit check:\s*(.{40,})$/m);
        const f = [];
        if (!inh) f.push('copy: no "Inherited concept: <name> (master <path>)" line');
        if (!fit) f.push('copy: no "Fit check:" line (≥40 chars) judging whether the master concept suits THIS business');
        return f.length ? bad(f[0], f) : ok('inherited concept evaluated for this business', [inh[1].trim()]);
      }
      const concepts = (s3.match(/^###\s*Concept\b.*$/gm) || []);
      if (concepts.length < 2 || concepts.length > 3) return bad(`§3 holds ${concepts.length} "### Concept" headings; a new direction needs 2-3`);
      return ok(`${concepts.length} concepts`, concepts);
    }
    case 'selection': {
      if (!ad) return bad('no ART-DIRECTION.md');
      const m = ad.match(/^Chosen concept:\s*(.+?)\s+[—-]+\s+because\s+(.{20,})$/m);
      if (!m) return bad('no "Chosen concept: <name> — because <reason ≥20 chars>" line');
      if (!copy && !(section(ad, 1) || '').trim()) return bad('§1 Concept paragraph is empty');
      return ok(`chosen: ${m[1]}`, [m[2].slice(0, 120)]);
    }
    case 'design-system': {
      if (!ad) return bad('no ART-DIRECTION.md');
      const f = [], ev = [];
      const type = tableRows(section(ad, 5)).slice(1);
      if (type.length < 6) f.push(`§5 type table has ${type.length} rows (need display, H1-H3, body, caption, button)`);
      for (const r of type) if (r.slice(0, 6).some(placeholder)) { f.push(`§5 row "${r[0]}" has empty cells`); break; }
      const colors = tableRows(section(ad, 6)).slice(1);
      const tok = {};
      for (const r of colors) {
        const hex = (r[1] || '').match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/i);
        if (!hex) { f.push(`§6 token "${r[0]}" has no hex value`); continue; }
        for (const name of r[0].split('/').map((x) => x.trim().replace(/\(.*\)/, '').trim())) tok[name] = hex[0];
      }
      const texts = Object.keys(tok).filter((k) => /^text/.test(k));
      const surfaces = Object.keys(tok).filter((k) => /^surface/.test(k));
      if (!texts.length || !surfaces.length) f.push('§6 needs tokens named text… and surface… so contrast can be measured');
      for (const t of texts) for (const s of surfaces) {
        const c = contrast(tok[t], tok[s]);
        ev.push(`${t} ${tok[t]} on ${s} ${tok[s]} = ${c.toFixed(2)}:1`);
        if (c < 4.5) f.push(`${t} on ${s} is ${c.toFixed(2)}:1 < 4.5`);
      }
      if (!/^-?\s*\*?\*?Template level:?\*?\*?\s*:?\s*L[123]/mi.test(section(ad, 7) || '')) f.push('§7 has no "Template level: L1|L2|L3" line');
      const motion = tableRows(section(ad, 9)).slice(1);
      if (motion.length < 6 || motion.some((r) => placeholder(r[1] || ''))) f.push('§9 motion table: every layer needs Used? yes/no');
      return f.length ? bad(f[0], [...f, ...ev]) : ok('type, colour (contrast measured), layout level and motion defined', ev);
    }
    case 'images': {
      const r = runNode('manifest.mjs', [join(d, 'IMAGE-MANIFEST.md')]);
      return r.code === 0 ? ok('manifest valid', r.out.trim().split('\n').slice(-6)) : bad('manifest invalid', r.out.trim().split('\n').slice(-12));
    }
    case 'hero-prototype': {
      if (!existsSync(site)) return bad('no site/index.html');
      const q = join(d, 'qa', 'hero', 'qa-report.json');
      const stale = fresh(q, site, 'qa/hero report');
      if (stale) return bad(stale);
      return readQa(q, st).r;
    }
    case 'hero-gate': {
      const p = join(d, 'HERO-CRITIQUE.md');
      const md = read(p);
      if (!md) return bad('no HERO-CRITIQUE.md (critic scores categories 1-5 at 390 and 1440)');
      const stale = fresh(p, site, 'HERO-CRITIQUE.md');
      if (stale) return bad(stale);
      return judgeCritique(md, 5);
    }
    case 'full-build': {
      const html = read(site);
      if (!html) return bad('no site/index.html');
      const f = [];
      const left = html.match(/\{\{[A-Z0-9_]+\}\}/g);
      if (left) f.push(`unfilled tokens: ${[...new Set(left)].slice(0, 6).join(' ')}`);
      const exc = new Set(st.exceptions.map((e) => e.check));
      const house = [
        ['house-map', /<iframe[^>]+google\.com\/maps/i.test(html), 'embedded Google map of the exact location'],
        ['house-noindex', /<meta[^>]+noindex/i.test(html), 'noindex meta'],
        ['house-banner', /preview/i.test((html.match(/<body[\s\S]{0,4000}/i) || [''])[0]), 'preview banner near the top of <body>'],
        ['house-footer', /Website preview prepared by Long Thuy Web/.test(html), 'footer line "Website preview prepared by Long Thuy Web"'],
        ['house-reduced-motion', /prefers-reduced-motion/.test(html), 'prefers-reduced-motion guard'],
      ];
      for (const [id2, has, what] of house) if (!has && !exc.has(id2)) f.push(`${id2}: missing ${what}`);
      return f.length ? bad(f[0], f) : ok('page built; tokens filled; house standards present', [rel(site)]);
    }
    case 'auto-qa': {
      const q = join(d, 'qa', 'full', 'qa-report.json');
      const stale = fresh(q, site, 'qa/full report');
      if (stale) return bad(stale);
      const { r } = readQa(q, st);
      if (r.status !== 'PASS') return r;
      const m = runNode('manifest.mjs', [join(d, 'IMAGE-MANIFEST.md'), '--html', site]);
      if (m.code !== 0) return bad('page images do not match IMAGE-MANIFEST.md', m.out.trim().split('\n').slice(-10));
      return ok(r.summary + '; every page image is in the manifest', r.evidence);
    }
    case 'critique': {
      const c = latestCritique(d);
      if (!c) return bad('no CRITIQUE-<n>.md');
      const f = [];
      const s1 = fresh(c, site, basename(c)); if (s1) f.push(s1);
      const j = judgeCritique(read(c), 10);
      if (j.status !== 'PASS') f.push(...j.evidence);
      const rv = join(d, 'REVIEW.md'), rvt = read(rv);
      if (!rvt || !/VERDICT:\s*PASS/i.test(rvt)) f.push('REVIEW.md (facts, intent, compliance) missing or not "VERDICT: PASS"');
      const s2 = fresh(rv, site, 'REVIEW.md'); if (rvt && s2) f.push(s2);
      return f.length ? bad(f[0], f) : ok(`${basename(c)} passes the weighted gate; REVIEW.md passes`, j.evidence);
    }
    case 'refinement': {
      // After any fix, both the QA and the critique must have been re-run on the final page.
      const f = [];
      for (const g of ['auto-qa', 'critique']) { const r = gate(st, g); if (r.status !== 'PASS') f.push(`${g}: ${r.summary}`); }
      return f.length ? bad(f[0], f) : ok('QA and critique are current for the final page');
    }
    case 'final': {
      const f = [];
      for (const g of ['auto-qa', 'critique']) { const r = gate(st, g); if (r.status !== 'PASS') f.push(`${g}: ${r.summary}`); }
      const base = join(d, 'qa', 'baseline');
      const shots = existsSync(base) ? readdirSync(base, { recursive: true }).filter((x) => /\.png$/i.test(String(x))) : [];
      if (!shots.length) f.push('no approved baseline shots in qa/baseline/ (qa.mjs --update-baseline)');
      if (!existsSync(join(d, 'FINAL.md'))) f.push('no FINAL.md (what shipped, lessons recorded, exceptions) ');
      return f.length ? bad(f[0], f) : ok('final approval: fresh QA + critique, baseline saved, FINAL.md written', [`${shots.length} baseline shots`]);
    }
  }
  return bad(`unknown stage ${id}`);
}

// ------------------------------------------------------------------ template check
export function templateCheck(mdir) {
  const html = read(join(mdir, 'index.html')), master = read(join(mdir, 'MASTER.md'));
  const f = [], ev = [];
  if (!html) return bad('no index.html');
  if (!master) return bad('no MASTER.md');
  const used = [...new Set(html.match(/\{\{[A-Z0-9_]+\}\}/g) || [])];
  const documented = [...new Set(master.match(/\{\{[A-Z0-9_]+\}\}/g) || [])];
  const pattern = (t) => new RegExp('^' + t.replace(/[{}]/g, '\\$&').replace(/\d+/g, '\\d+') + '$');
  const docPats = documented.map(pattern);
  const undocumented = used.filter((t) => !docPats.some((p) => p.test(t)));
  if (undocumented.length) f.push(`tokens used but not documented in MASTER.md: ${undocumented.join(' ')}`);
  const unused = documented.filter((t) => !used.some((u) => pattern(t).test(u)));
  if (unused.length) f.push(`tokens documented but not in index.html: ${unused.join(' ')}`);
  ev.push(`${used.length} tokens used, ${documented.length} documented`);
  if (!existsSync(join(mdir, 'ART-DIRECTION.md'))) f.push('no ART-DIRECTION.md: a V3 master carries its concept, systems and motion table');
  if (!existsSync(join(mdir, 'IMAGE-MANIFEST.md'))) f.push('no IMAGE-MANIFEST.md: a V3 master carries its image set');
  if (!/Layout variants|L2 variants/i.test(master)) f.push('MASTER.md lists no L2 layout variants (V3: a master supports adaptive layouts, not only token swaps)');
  return f.length ? bad(f[0], [...f, ...ev]) : ok('template valid', ev);
}

// ------------------------------------------------------------------ commands
function print(r, title) {
  console.log(`${title}: ${r.status} — ${r.summary}`);
  for (const e of r.evidence || []) console.log(`  · ${e}`);
}

function nextHint(st) {
  const s = STAGES[st.current - 1];
  if (!s) return 'All stages complete.';
  const d = `webdesign/clients/${st.slug}`;
  const q = 'node webdesign/tools/qa/qa.mjs';
  const hints = {
    research: `DOSSIER.md + refs/ screenshots${st.mode === 'redesign' ? ` + audit (${q} <old url> --out ${d}/audit)` : ''}`,
    concepts: `ART-DIRECTION.md from templates/ART-DIRECTION.md (art-director agent)`,
    selection: 'the "Chosen concept: … — because …" line in ART-DIRECTION.md',
    'design-system': 'ART-DIRECTION.md §5-§9 (type, colour tokens, layout level, motion table)',
    images: `IMAGE-MANIFEST.md + img/ + img/contact-sheet.png (node webdesign/tools/manifest.mjs ${d}/IMAGE-MANIFEST.md --sheet)`,
    'hero-prototype': `header + hero in site/index.html, then ${q} ${d}/site --hero-only --out ${d}/qa/hero`,
    'hero-gate': 'HERO-CRITIQUE.md by the design-critic agent (categories 1-5, each ≥7)',
    'full-build': 'complete site/index.html (builder agent)',
    'auto-qa': `${q} ${d}/site --out ${d}/qa/full${existsSync(join(dir(st.slug), 'qa', 'baseline')) ? ` --baseline ${d}/qa/baseline` : ''}`,
    critique: 'CRITIQUE-<n>.md (design-critic, blind) + REVIEW.md (site-reviewer)',
    refinement: 'fix by root cause; re-run QA and critique on the final page',
    final: `${q} ${d}/site --out ${d}/qa/full --update-baseline --baseline ${d}/qa/baseline; write FINAL.md; LESSONS.md`,
  };
  return `Next: stage ${s.n} ${s.name} — produce ${hints[s.id]}, then: node webdesign/tools/s4.mjs advance ${st.slug}`;
}

function cmdStatus(st) {
  console.log(renderMd(st).split('## Gate history')[0].trim());
  const stale = [];
  // Once the full page is built (stage 8), the hero checks are superseded by the full QA and critique:
  // the page always changes after them, so flagging them stale would only be noise.
  const heroDone = st.completed.includes('full-build');
  for (const id of st.completed) {
    if (heroDone && id.startsWith('hero-')) continue;
    if (['auto-qa', 'critique', 'hero-prototype', 'hero-gate', 'refinement', 'final'].includes(id)) {
      const r = gate(st, id);
      if (r.status !== 'PASS') stale.push(`${id}: ${r.summary}`);
    }
  }
  if (stale.length) { console.log('\nSTALE (completed gates that no longer hold — the page changed or a report vanished):'); stale.forEach((s) => console.log('  ! ' + s)); }
  console.log('\n' + nextHint(st));
}

function record(st, event, stage, note) { st.history.push({ at: now(), event, stage, note }); st.updated = now(); }

function main() {
  const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
  const [cmd, a1, a2, a3] = pos;
  if (flag('clients')) CLIENTS = resolve(flag('clients'));
  try {
    switch (cmd) {
      case 'init': {
        if (!a1) throw new Error('usage: init <slug> --mode new|copy|redesign');
        const mode = flag('mode') || 'new';
        if (!['new', 'copy', 'redesign'].includes(mode)) throw new Error('mode must be new, copy or redesign');
        const d = dir(a1);
        if (existsSync(join(d, 'STATUS.json'))) throw new Error(`${a1} already has STATUS.json (use status)`);
        for (const sub of ['', 'refs', 'img', 'img/prompts', 'qa']) mkdirSync(join(d, sub), { recursive: true });
        const st = { standard: 'S4-V3', slug: a1, mode, master: flag('master') || null, level: flag('level') || (mode === 'copy' ? 'L2' : 'L3'),
          current: 1, completed: [], gates: {}, issues: [], exceptions: [], history: [], created: now(), updated: now() };
        record(st, 'init', null, `mode ${mode}`);
        saveState(st);
        console.log(`initialised ${rel(d)}/STATUS.json`); console.log(nextHint(st));
        return 0;
      }
      case 'status': { cmdStatus(loadState(a1)); return 0; }
      case 'check': {
        const st = loadState(a1);
        const id = a2 ? (STAGES.find((s) => s.id === a2 || String(s.n) === a2) || {}).id : STAGES[st.current - 1]?.id;
        if (!id) throw new Error('unknown stage');
        const r = gate(st, id); print(r, `check ${id}`); return r.status === 'PASS' ? 0 : 1;
      }
      case 'advance': {
        const st = loadState(a1);
        if (st.current > 12) { console.log('already complete'); return 0; }
        const s = STAGES[st.current - 1];
        // every earlier gate must still hold (nothing skipped, nothing gone stale)
        for (const prev of STAGES.slice(0, st.current - 1)) {
          if (!st.completed.includes(prev.id)) { console.log(`REFUSED: stage ${prev.n} ${prev.id} is not complete`); return 1; }
        }
        const r = gate(st, s.id);
        st.gates[s.id] = { status: r.status, summary: r.summary, evidence: r.evidence, at: now() };
        print(r, `gate ${s.n} ${s.id}`);
        if (r.status !== 'PASS') { record(st, 'gate-failed', s.id, r.summary); saveState(st); console.log(`REFUSED: stage ${s.n} stays open. Fix the cause (or go back to an earlier stage), then advance again.`); return 1; }
        st.completed.push(s.id); st.current += 1; record(st, 'gate-passed', s.id, r.summary); saveState(st);
        console.log(nextHint(st)); return 0;
      }
      case 'back': {
        const st = loadState(a1);
        const s = STAGES.find((x) => x.id === a2 || String(x.n) === a2);
        if (!s || !a3) throw new Error('usage: back <slug> <stage> "reason"');
        st.completed = st.completed.filter((id) => STAGES.find((x) => x.id === id).n < s.n);
        for (const x of STAGES) if (x.n >= s.n) delete st.gates[x.id];
        st.current = s.n; record(st, 'back', s.id, a3); saveState(st);
        console.log(`back to stage ${s.n} ${s.name}; later stages reopened.`); return 0;
      }
      case 'issue': {
        const st = loadState(a1);
        if (a2 === 'add' && a3) { const n = st.issues.length + 1; st.issues.push({ n, text: a3, at: now(), closed: false }); record(st, 'issue', null, a3); }
        else if (a2 === 'close' && a3) { const i = st.issues.find((x) => x.n === Number(a3)); if (!i) throw new Error('no such issue'); i.closed = now(); record(st, 'issue-closed', null, i.text); }
        else throw new Error('usage: issue <slug> add "text" | close <n>');
        saveState(st); console.log('ok'); return 0;
      }
      case 'except': {
        const st = loadState(a1);
        const by = flag('by');
        if (!a2 || !a3 || !['owner', 'orchestrator'].includes(by)) throw new Error('usage: except <slug> <check-id> "reason" --by owner|orchestrator');
        if (/^(critique|rubric|hero-gate|total|floor)/.test(a2)) { console.log('REFUSED: the rubric gate cannot be excepted'); return 1; }
        if (OWNER_ONLY.has(a2) && by !== 'owner') { console.log(`REFUSED: ${a2} is a house standard (the owner's order); only the owner can except it`); return 1; }
        st.exceptions.push({ check: a2, reason: a3, by, at: now() }); record(st, 'exception', null, `${a2}: ${a3} (${by})`); saveState(st);
        console.log('exception recorded'); return 0;
      }
      case 'can-deploy': {
        const st = loadState(a1);
        const f = [];
        for (const s of STAGES.slice(0, 11)) if (!st.completed.includes(s.id)) f.push(`stage ${s.n} ${s.id} not complete`);
        for (const id of ['auto-qa', 'critique']) { const r = gate(st, id); if (r.status !== 'PASS') f.push(`${id} no longer holds: ${r.summary}`); }
        if (f.length) { console.log('DEPLOY BLOCKED'); f.forEach((x) => console.log('  - ' + x)); return 1; }
        console.log('DEPLOY ALLOWED (all gates passed and fresh). Deploying still needs the owner\'s permission.'); return 0;
      }
      case 'template-check': { const r = templateCheck(resolve(a1)); print(r, `template ${a1}`); return r.status === 'PASS' ? 0 : 1; }
      case 'selftest': return selftest();
      default:
        console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 15).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
        return 2;
    }
  } catch (e) { console.error('error: ' + e.message); return 2; }
}

// ------------------------------------------------------------------ selftest: failed gates must block
function selftest() {
  const tmp = join(WEB, 'clients', '_s4-selftest');
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  const results = [];
  const expect = (name, cond) => { results.push([cond ? 'ok' : 'WRONG', name]); };
  const run = (...a) => spawnSync(process.execPath, [fileURLToPath(import.meta.url), ...a, '--clients', tmp], { encoding: 'utf8' });
  const slug = 'demo';
  const d = join(tmp, slug);
  expect('init creates state', run('init', slug, '--mode', 'new').status === 0 && existsSync(join(d, 'STATUS.json')));
  expect('advance with no dossier is refused (exit 1)', run('advance', slug).status === 1);
  expect('refused gate leaves stage 1 current', JSON.parse(readFileSync(join(d, 'STATUS.json'), 'utf8')).current === 1);
  writeFileSync(join(d, 'DOSSIER.md'), Array.from({ length: 40 }, (_, i) => `line ${i}`).join('\n'));
  expect('new design without 3 references is refused', run('advance', slug).status === 1);
  for (const n of [1, 2, 3]) writeFileSync(join(d, 'refs', `ref${n}.png`), 'x');
  expect('research passes with dossier + 3 refs', run('advance', slug).status === 0);
  writeFileSync(join(d, 'ART-DIRECTION.md'), '# AD\n## 1. Concept\nMorning counter.\n## 3. Concepts considered\n### Concept A — Morning counter\n');
  expect('one concept is refused for a new direction', run('advance', slug).status === 1);
  writeFileSync(join(d, 'ART-DIRECTION.md'), '# AD\n## 1. Concept\nMorning counter.\n## 3. Concepts considered\n### Concept A — Morning counter\n### Concept B — Paper bag\n');
  expect('two concepts pass', run('advance', slug).status === 0);
  expect('selection without a reason is refused', run('advance', slug).status === 1);
  // a design system whose text token fails contrast (the gold-on-cream bug, 4.3:1) must be refused
  const ds = (textHex) => '# AD\n## 1. Concept\nMorning counter.\n## 3. Concepts considered\n### Concept A — Morning counter\n### Concept B — Paper bag\n' +
    'Chosen concept: Morning counter — because the reviews praise speed and the counter is the whole shop.\n' +
    '## 5. Typography system\n| Role | Face | Size | Weight | LH | Track |\n|---|---|---|---|---|---|\n' +
    ['Display', 'H1', 'H2', 'H3', 'Body', 'Caption', 'Button'].map((r) => `| ${r} | Inter | 16 | 400 | 1.5 | 0 |`).join('\n') +
    `\n## 6. Color system\n| Token | Hex | Use | Contrast |\n|---|---|---|---|\n| text | ${textHex} | body | x |\n| surface-1 | #F6EFE3 | ground | x |\n` +
    '## 7. Layout composition\n- Template level: L3\n## 9. Motion direction\n| Layer | Used? |\n|---|---|\n' + ['Entrance', 'Hero', 'Scroll', 'Hover', 'Micro', 'Transition'].map((l) => `| ${l} | yes |`).join('\n') + '\n';
  writeFileSync(join(d, 'ART-DIRECTION.md'), ds('#8A6A23'));
  expect('selection with a reason passes', run('advance', slug).status === 0);
  const r1 = run('advance', slug);
  expect('design system with 4.3:1 text token is refused', r1.status === 1 && /4\.\d\d:1 < 4\.5/.test(r1.stdout));
  writeFileSync(join(d, 'ART-DIRECTION.md'), ds('#2B1D14'));
  expect('design system with ink text passes', run('advance', slug).status === 0);
  expect('images without a manifest are refused', run('advance', slug).status === 1);
  const head = '| ID | File/URL | Role | Subject | Art direction | Ratio | Focal point | Tone | Source | Licence | Viewed at ship crop | Approved |\n|---|---|---|---|---|---|---|---|---|---|---|---|\n';
  const stockRow = '| hero-1 | https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb | hero | coffee counter | morning light, warm grade | 4:5 / 16:9 | cup, left third | warm | stock https://unsplash.com/photos/x | Unsplash licence | yes 2026-12-10 | yes |\n';
  const aiRow = '| bagel-1 | img/bagel-1.webp | product | bagel wrapped to go | same light as hero | 4:3 | bagel centre | warm | AI | generated for this page | yes 2026-12-10 | yes |\n';
  const setLine = '\nSet check: both images share warm morning light, shallow depth of field and paper props.\n';
  writeFileSync(join(d, 'IMAGE-MANIFEST.md'), head + stockRow + aiRow + setLine);
  writeFileSync(join(d, 'img', 'contact-sheet.png'), 'x');
  writeFileSync(join(d, 'img', 'prompts', 'bagel-1.md'), 'A beautiful photo of a bagel, high quality.\n');
  const rg = run('advance', slug);
  expect('a generic AI prompt ("beautiful photo of a bagel") is refused', rg.status === 1 && /shot brief is generic/.test(rg.stdout));
  writeFileSync(join(d, 'img', 'prompts', 'bagel-1.md'), 'Subject: sesame bagel wrapped in brown paper, half open\nCamera: 45 degrees, 50mm feel, f/2.8\nLight: low morning sun from the left, 3200K\nComposition: bagel in the right third, space left for text\nPalette: espresso, kraft paper, marigold napkin\nExclude: no text, no logos, no hands, no cups with print\n');
  expect('a complete manifest with an art-directed AI brief passes (control)', run('advance', slug).status === 0);
  // jump the state forward to test the late gates directly
  const st = JSON.parse(readFileSync(join(d, 'STATUS.json'), 'utf8'));
  st.completed = STAGES.slice(0, 9).map((s) => s.id); st.current = 10; writeFileSync(join(d, 'STATUS.json'), JSON.stringify(st));
  mkdirSync(join(d, 'site'), { recursive: true }); writeFileSync(join(d, 'site', 'index.html'), '<html></html>');
  const crit = (scores, oe = '- none found') => `# Critique\n| # | Category | Weight | Score | Weighted | Note |\n|---|---|---|---|---|---|\n` +
    RUBRIC.map(([n, w], i) => `| ${i + 1} | ${n} | ${w} | ${scores[i]} | | |`).join('\n') + `\n\n## Objective errors (each = FAIL)\n${oe}\n`;
  writeFileSync(join(d, 'REVIEW.md'), '## VERDICT: PASS\n');
  // high average hiding weak images: total 84 but image quality 4 -> must fail
  writeFileSync(join(d, 'CRITIQUE-1.md'), crit([9, 9, 4, 9, 9, 9, 9, 9, 9, 9]));
  expect('a 9/9/4 critique (weak images hidden by average) is refused', run('advance', slug).status === 1);
  writeFileSync(join(d, 'CRITIQUE-2.md'), crit([8, 8, 8, 8, 8, 8, 8, 8, 8, 8], '- hero headline clipped at 390'));
  expect('a critique listing an objective error is refused', run('advance', slug).status === 1);
  writeFileSync(join(d, 'CRITIQUE-3.md'), crit([7, 7, 7, 7, 7, 7, 7, 7, 7, 7]));
  expect('a 70/100 critique is refused (total < 80)', run('advance', slug).status === 1);
  writeFileSync(join(d, 'CRITIQUE-4.md'), crit([8, 8, 8, 8, 8, 8, 8, 8, 8, 8]));
  expect('an 80/100 critique with floors met passes', run('advance', slug).status === 0);
  // the page changes after the critique: the gate must go stale and deploy must be blocked
  const later = Date.now() / 1000 + 5;
  writeFileSync(join(d, 'site', 'index.html'), '<html><body>changed</body></html>');
  spawnSync(process.execPath, ['-e', `require('fs').utimesSync(${JSON.stringify(join(d, 'site', 'index.html'))}, ${later}, ${later})`]);
  const rr = run('advance', slug);
  expect('critique older than the page is refused at refinement (named as stale)', rr.status === 1 && /CRITIQUE-4\.md is older than site\/index\.html/.test(rr.stdout));
  expect('deploy is blocked while gates are open or stale', run('can-deploy', slug).status === 1);
  expect('owner-only house standard cannot be excepted by the orchestrator', run('except', slug, 'house-map', 'no map', '--by', 'orchestrator').status === 1);
  expect('the rubric gate cannot be excepted', run('except', slug, 'critique', 'skip', '--by', 'owner').status === 1);
  // template-check: a complete V3 master passes (control), an undocumented token fails
  const m = join(tmp, 'master');
  mkdirSync(m, { recursive: true });
  writeFileSync(join(m, 'index.html'), '<h1>{{BUSINESS_NAME}}</h1><p>{{OFFER_1_NAME}} {{OFFER_2_NAME}}</p>');
  writeFileSync(join(m, 'MASTER.md'), '| `{{BUSINESS_NAME}}` | name |\n| `{{OFFER_1_NAME}}` ... `{{OFFER_4_NAME}}` | offers |\n## Layout variants\n- hero A, hero B\n');
  writeFileSync(join(m, 'ART-DIRECTION.md'), '# AD');
  writeFileSync(join(m, 'IMAGE-MANIFEST.md'), '# IM');
  expect('template-check passes a complete V3 master (control)', run('template-check', m).status === 0);
  writeFileSync(join(m, 'index.html'), '<h1>{{BUSINESS_NAME}}</h1><p>{{OFFER_1_NAME}} {{SECRET_TOKEN}}</p>');
  const rt = run('template-check', m);
  expect('template-check fails an undocumented token', rt.status === 1 && /SECRET_TOKEN/.test(rt.stdout));
  // a fresh process recovers the state from disk alone
  const rs = run('status', slug);
  expect('status in a new process recovers the current stage (11)', rs.status === 0 && /Current stage: \*\*11\./.test(rs.stdout));
  rmSync(tmp, { recursive: true, force: true });
  const wrong = results.filter((r) => r[0] !== 'ok');
  for (const [s, n] of results) console.log(`${s === 'ok' ? 'ok   ' : 'WRONG'} ${n}`);
  console.log(`\n${results.length - wrong.length}/${results.length} expectations hold`);
  return wrong.length ? 1 : 0;
}

if (resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) process.exitCode = main();
