#!/usr/bin/env node
// Runs qa.mjs on every synthetic fixture and checks the gate catches what each one is built
// to show. The `good` fixture is the control: it must PASS. Exit 1 if any expectation is wrong.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIX = path.join(HERE, 'fixtures');
const OUT = path.join(HERE, '.out', 'selftest');

// fixture -> check that must FAIL (null = control, verdict must be PASS)
const EXPECT = {
  good: null,
  'contrast-gold-on-cream': 'contrast',
  'contrast-cascade-card': 'contrast',
  'small-body-flat-h2': 'type-scale',
  'overflow-390': 'horizontal-overflow',
  'overflow-320': 'horizontal-overflow',
  'broken-image': 'images',
  'console-error': 'console',
  'no-reduced-motion': 'reduced-motion',
  'missing-font': 'fonts',
  'tiny-tap-target': 'tap-targets',
  'slow-lcp': 'performance',
};
// these only warn, so the page's verdict stays PASS
const WARNS = new Set(['slow-lcp']);

const only = process.argv.slice(2);
const rows = [];
let wrong = 0;
for (const [name, check] of Object.entries(EXPECT)) {
  if (only.length && !only.includes(name)) continue;
  const out = path.join(OUT, name);
  process.stderr.write(`[selftest] ${name}\n`);
  const r = spawnSync(process.execPath, [path.join(HERE, 'qa.mjs'), path.join(FIX, name), '--out', out], { encoding: 'utf8' });
  let rep = null;
  try { rep = JSON.parse(fs.readFileSync(path.join(out, 'qa-report.json'), 'utf8')); } catch {}
  if (!rep) { rows.push({ name, expect: check || 'PASS', got: 'NO REPORT (exit ' + r.status + ')', verdict: '-', others: (r.stderr || '').split('\n').slice(-3).join(' '), ok: false }); wrong++; continue; }
  const byId = Object.fromEntries(rep.checks.map((c) => [c.id, c]));
  const fails = rep.checks.filter((c) => c.status === 'FAIL').map((c) => c.id);
  const notRun = rep.checks.filter((c) => c.required && c.status === 'NOT_RUN').map((c) => c.id);
  let ok, got;
  if (check === null) { ok = rep.verdict === 'PASS' && r.status === 0; got = rep.verdict; }
  else if (WARNS.has(name)) { got = byId[check] ? byId[check].status : 'missing'; ok = got === 'WARN' && rep.verdict === 'PASS' && r.status === 0; }
  else { got = byId[check] ? byId[check].status : 'missing'; ok = got === 'FAIL' && rep.verdict === 'FAIL' && r.status === 1; }
  const others = fails.filter((id) => id !== check).concat(notRun.map((id) => id + ':NOT_RUN'));
  if (!ok) wrong++;
  rows.push({ name, expect: check ? check + (WARNS.has(name) ? '=WARN' : '=FAIL') : 'verdict PASS', got: check ? `${check}=${got}` : got, verdict: `${rep.verdict} (exit ${r.status})`, others: others.join(', ') || '-', ok });
}

const cols = [['fixture', 'name'], ['expected', 'expect'], ['got', 'got'], ['verdict', 'verdict'], ['other FAIL / NOT_RUN', 'others'], ['ok', 'ok']];
const w = cols.map(([h, k]) => Math.max(h.length, ...rows.map((r) => String(r[k] === true ? 'yes' : r[k] === false ? 'NO' : r[k]).length)));
const line = (vals) => '| ' + vals.map((v, i) => String(v).padEnd(w[i])).join(' | ') + ' |';
console.log(line(cols.map(([h]) => h)));
console.log('|' + w.map((n) => '-'.repeat(n + 2)).join('|') + '|');
for (const r of rows) console.log(line(cols.map(([, k]) => (r[k] === true ? 'yes' : r[k] === false ? 'NO' : r[k]))));
console.log(wrong ? `\nSELFTEST FAILED: ${wrong} expectation(s) wrong` : `\nSELFTEST PASSED: ${rows.length} fixtures as expected`);
process.exitCode = wrong ? 1 : 0;
